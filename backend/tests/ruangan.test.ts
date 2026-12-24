import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import type { Ruangan } from "../src/modules/ruangan/ruangan.repository";
import { cookieLogin, isiAkunTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const siswa = await cookieLogin("siswa", "0011");

const BAWAH = { id_gedung: 1, lantai: 1, sisi: "bawah" };

const kirim = (method: string, path: string, json?: unknown, cookie: string | undefined = admin) =>
  panggil(method, `/ruangan${path}`, { cookie, json });
const isiKelas = (dari: number, sampai: number, letak = BAWAH) =>
  kirim("POST", "/kelas", { ...letak, dari, sampai });

/** Isi satu sisi sebagai pasangan [urutan, nama], dibaca lewat API. */
async function isiSisi(sisi = "bawah", lantai = 1) {
  const { isi } = await panggil("GET", "/ruangan", { cookie: admin });
  return isi.data[0].ruangan
    .filter((r: Ruangan) => r.sisi === sisi && r.lantai === lantai)
    .map((r: Ruangan) => [r.urutan, r.nama]);
}

async function kirimAspirasi(idRuangan: number, status: string, hariLalu = 0) {
  await sql`
    WITH pelaporan AS (
      INSERT INTO input_aspirasi (nis, id_kategori, id_ruangan, lokasi, ket, dibuat_pada)
      VALUES (
        '0011', 1, ${idRuangan}, 'Lokasi awal', 'Rusak', now() - ${hariLalu} * interval '1 day'
      )
      RETURNING id_pelaporan
    )
    INSERT INTO aspirasi (id_pelaporan, status) SELECT id_pelaporan, ${status} FROM pelaporan
  `;
}

beforeEach(async () => {
  await isiAkunTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC')`;
  await sql`INSERT INTO gedung (nama) VALUES ('Gedung 1'), ('Gedung 2')`;
});

describe("daftar ruangan", () => {
  test("siswa dan admin melihat semua gedung, termasuk yang masih kosong", async () => {
    await kirim("POST", "", { ...BAWAH, lantai: 2, nama: "Gudang" });
    await isiKelas(2, 3);
    for (const cookie of [siswa, admin]) {
      const { status, isi } = await panggil("GET", "/ruangan", { cookie });
      expect(status).toBe(200);
      expect(isi.data.map((g: { nama: string }) => g.nama)).toEqual(["Gedung 1", "Gedung 2"]);
      expect(isi.data[0].ruangan.map((r: Ruangan) => r.nama)).toEqual([
        "Ruang 2",
        "Ruang 3",
        "Gudang",
      ]);
      expect(isi.data[1].ruangan).toEqual([]);
      expect(isi.data[0].ruangan[0]).toEqual({
        id_ruangan: 2,
        lantai: 1,
        sisi: "bawah",
        urutan: 1,
        nama: "Ruang 2",
        label: "2",
        datar: false,
      });
    }
  });

  test("denah: status paling mendesak, jumlah aktif, dan umur paling lama", async () => {
    await isiKelas(1, 4);
    await kirimAspirasi(1, "Proses", 9);
    await kirimAspirasi(1, "Menunggu", 3);
    await kirimAspirasi(1, "Selesai", 40);
    await kirimAspirasi(2, "Proses", 1);
    await kirimAspirasi(3, "Selesai", 5);

    const { status, isi } = await panggil("GET", "/ruangan/denah", { cookie: siswa });
    expect(status).toBe(200);
    const keadaan = isi.data[0].ruangan.map(
      (r: { status: string; jumlah_aktif: number; hari_terlama: number }) => [
        r.status,
        r.jumlah_aktif,
        r.hari_terlama,
      ],
    );
    expect(keadaan).toEqual([
      ["Menunggu", 2, 9],
      ["Proses", 1, 1],
      [null, 0, null],
      [null, 0, null],
    ]);
    expect(isi.data[0].ruangan[0].nama).toBe("Ruang 1");
    expect(JSON.stringify(isi)).not.toContain("Ani");
  });
});

describe("gedung", () => {
  test("admin menambah dan mengganti nama", async () => {
    const tambah = await kirim("POST", "/gedung", { nama: " Gedung 3 " });
    expect(tambah.status).toBe(201);
    expect(tambah.isi.data).toEqual({ id_gedung: 3, nama: "Gedung 3" });
    const ganti = await kirim("PUT", "/gedung/3", { nama: "Aula" });
    expect(ganti.isi.data).toEqual({ id_gedung: 3, nama: "Aula" });
  });

  test("nama dobel 409, input salah 400, id tidak ada 404", async () => {
    const tambah = await kirim("POST", "/gedung", { nama: "Gedung 1" });
    const ganti = await kirim("PUT", "/gedung/2", { nama: "Gedung 1" });
    expect([tambah.status, ganti.status]).toEqual([409, 409]);
    expect(tambah.isi.message).toBe('Gedung "Gedung 1" sudah ada');
    for (const nama of ["", null, 5, "x".repeat(31)]) {
      expect((await kirim("POST", "/gedung", { nama })).status).toBe(400);
    }
    expect((await kirim("PUT", "/gedung/99", { nama: "X" })).status).toBe(404);
    expect((await kirim("PUT", "/gedung/abc", { nama: "X" })).status).toBe(404);
  });
});

describe("menambah ruangan", () => {
  test("ruangan bernama masuk ke urutan terakhir, nama pendek dipakai jadi label", async () => {
    await isiKelas(1, 2);
    const { status, isi } = await kirim("POST", "", { ...BAWAH, nama: "Lab RPL" });
    expect(status).toBe(201);
    expect(isi.data).toEqual({
      id_ruangan: 3,
      lantai: 1,
      sisi: "bawah",
      urutan: 3,
      nama: "Lab RPL",
      label: "Lab RPL",
      datar: false,
    });
  });

  test("nama lebih dari 10 karakter butuh label", async () => {
    const json = { ...BAWAH, nama: "Laboratorium Bahasa" };
    const tanpaLabel = await kirim("POST", "", json);
    expect(tanpaLabel.status).toBe(400);
    expect(tanpaLabel.isi.message).toContain("label singkat");
    const { isi } = await kirim("POST", "", { ...json, label: "Bahasa" });
    expect(isi.data.label).toBe("Bahasa");
  });

  test("tengah dan luar: hanya lantai 1, tengah hanya satu, tempat terbuka ditandai datar", async () => {
    const tengah = { id_gedung: 1, lantai: 1, sisi: "tengah" };
    const luar = { ...tengah, sisi: "luar" };
    expect((await kirim("POST", "", { ...tengah, nama: "Lapangan" })).isi.data.datar).toBe(true);
    expect((await kirim("POST", "", { ...tengah, nama: "Taman" })).status).toBe(409);
    expect((await kirim("POST", "", { ...luar, lantai: 2, nama: "Pos" })).status).toBe(400);
    expect((await kirim("POST", "", { ...luar, nama: "Pos" })).isi.data.datar).toBe(false);
    const parkir = await kirim("POST", "", { ...luar, nama: "Parkir", datar: true });
    expect(parkir.isi.data.datar).toBe(true);
    const kelas = await kirim("POST", "", { ...BAWAH, nama: "Kelas", datar: true });
    expect(kelas.isi.data.datar).toBe(false);
  });

  test("kelas bernomor ditambah sekaligus", async () => {
    const { status, isi } = await isiKelas(28, 29);
    expect(status).toBe(201);
    expect(isi.data.map((r: Ruangan) => [r.urutan, r.nama, r.label])).toEqual([
      [1, "Ruang 28", "28"],
      [2, "Ruang 29", "29"],
    ]);
    expect((await isiKelas(1, 12, { ...BAWAH, lantai: 2 })).status).toBe(201);
  });

  test("nomor yang sudah ada disebut semua, dan tidak ada yang disimpan", async () => {
    await isiKelas(5, 6);
    const { status, isi } = await isiKelas(4, 7, { ...BAWAH, sisi: "atas" });
    expect(status).toBe(409);
    expect(isi.message).toContain("Ruang 5, Ruang 6 sudah ada di Gedung 1");
    expect(await isiSisi("atas")).toEqual([]);
    // Nama yang sama boleh dipakai di gedung lain.
    expect((await isiKelas(5, 6, { ...BAWAH, id_gedung: 2 })).status).toBe(201);
  });

  test("lorong tidak punya nama, dan boleh lebih dari satu", async () => {
    await isiKelas(1, 1);
    const { status, isi } = await kirim("POST", "/lorong", BAWAH);
    expect(status).toBe(201);
    expect(isi.data).toMatchObject({ urutan: 2, nama: null, label: null });
    expect((await kirim("POST", "/lorong", BAWAH)).status).toBe(201);
  });

  test("beberapa admin menambah bersamaan, urutannya tetap 1 sampai 5", async () => {
    const hasil = await Promise.all([1, 2, 3, 4, 5].map((nomor) => isiKelas(nomor, nomor)));
    expect(hasil.map(({ status }) => status)).toEqual([201, 201, 201, 201, 201]);
    expect((await isiSisi()).map(([urutan]: [number]) => urutan)).toEqual([1, 2, 3, 4, 5]);
  });

  test("input salah dibalas 400", async () => {
    const salah = [
      { ...BAWAH, id_gedung: 99 },
      { ...BAWAH, id_gedung: "satu" },
      { ...BAWAH, lantai: 0 },
      { ...BAWAH, lantai: 11 },
      { ...BAWAH, lantai: 1.5 },
      { ...BAWAH, sisi: "utara" },
      { lantai: 1, sisi: "bawah" },
    ];
    for (const letak of salah) {
      expect((await kirim("POST", "", { ...letak, nama: "Pos" })).status).toBe(400);
      expect((await kirim("POST", "/kelas", { ...letak, dari: 1, sampai: 1 })).status).toBe(400);
      expect((await kirim("POST", "/lorong", letak)).status).toBe(400);
    }
    for (const nama of ["", "  ", 5, "x".repeat(31)]) {
      expect((await kirim("POST", "", { ...BAWAH, nama })).status).toBe(400);
    }
    for (const [dari, sampai] of [
      [3, 2],
      [1, 13],
      [0, 2],
      ["a", 2],
      [998, 1000],
    ]) {
      const { status } = await kirim("POST", "/kelas", { ...BAWAH, dari, sampai });
      expect(status).toBe(400);
    }
    const tengah = { id_gedung: 1, lantai: 1, sisi: "tengah" };
    expect((await kirim("POST", "/lorong", tengah)).status).toBe(400);
    expect((await kirim("POST", "/kelas", { ...tengah, dari: 1, sampai: 1 })).status).toBe(400);
  });
});

describe("mengubah ruangan", () => {
  beforeEach(() => isiKelas(1, 4));

  test("nama dan label diganti tanpa mengubah lokasi aspirasi yang sudah terkirim", async () => {
    await kirimAspirasi(1, "Menunggu");
    const { status, isi } = await kirim("PUT", "/1", { nama: "Laboratorium", label: "Lab" });
    expect(status).toBe(200);
    expect(isi.data).toMatchObject({ id_ruangan: 1, nama: "Laboratorium", label: "Lab" });
    const [aspirasi] = await sql`SELECT lokasi, id_ruangan FROM input_aspirasi`;
    expect(aspirasi).toEqual({ lokasi: "Lokasi awal", id_ruangan: 1 });
  });

  test("lorong yang diberi nama berubah jadi ruangan", async () => {
    const { isi } = await kirim("POST", "/lorong", BAWAH);
    const ganti = await kirim("PUT", `/${isi.data.id_ruangan}`, { nama: "Gudang" });
    expect(ganti.isi.data).toMatchObject({ urutan: 5, nama: "Gudang", label: "Gudang" });
  });

  test("nama yang dipakai ruangan lain dibalas 409, namanya sendiri boleh", async () => {
    const dobel = await kirim("PUT", "/1", { nama: "Ruang 2", label: "2" });
    expect(dobel.status).toBe(409);
    expect(dobel.isi.message).toContain("Ruang 2 sudah ada di Gedung 1");
    expect((await kirim("PUT", "/1", { nama: "Ruang 1", label: "Satu" })).status).toBe(200);
  });

  test("geser menukar dengan tetangganya, dan berhenti di ujung", async () => {
    const { status, isi } = await kirim("PATCH", "/3/urutan", { geser: -1 });
    expect(status).toBe(200);
    expect(isi.data.map((r: Ruangan) => [r.urutan, r.nama])).toEqual([
      [1, "Ruang 1"],
      [2, "Ruang 3"],
      [3, "Ruang 2"],
      [4, "Ruang 4"],
    ]);
    await kirim("PATCH", "/1/urutan", { geser: -1 });
    await kirim("PATCH", "/4/urutan", { geser: 1 });
    expect(await isiSisi()).toEqual(isi.data.map((r: Ruangan) => [r.urutan, r.nama]));
  });

  test("setelah dihapus, urutan yang tersisa dirapikan", async () => {
    expect((await kirim("DELETE", "/2")).status).toBe(200);
    expect(await isiSisi()).toEqual([
      [1, "Ruang 1"],
      [2, "Ruang 3"],
      [3, "Ruang 4"],
    ]);
  });

  test("ruangan yang sudah dipakai aspirasi tidak bisa dihapus", async () => {
    await kirimAspirasi(2, "Selesai");
    const { status, isi } = await kirim("DELETE", "/2");
    expect(status).toBe(409);
    expect(isi.message).toContain("Ruang 2 sudah dipakai aspirasi");
    expect(await isiSisi()).toHaveLength(4);
  });

  test("satu sisi dikosongkan, kecuali ada yang sudah dipakai", async () => {
    await isiKelas(5, 6, { ...BAWAH, lantai: 2 });
    await kirimAspirasi(3, "Menunggu");
    const alamat = "/sisi?id_gedung=1&lantai=1&sisi=bawah";
    const ditolak = await kirim("DELETE", alamat);
    expect(ditolak.status).toBe(409);
    expect(ditolak.isi.message).toContain("Ruang 3 sudah dipakai aspirasi");
    expect(await isiSisi()).toHaveLength(4);

    await sql`DELETE FROM input_aspirasi`;
    expect((await kirim("DELETE", alamat)).status).toBe(200);
    expect(await isiSisi()).toEqual([]);
    expect(await isiSisi("bawah", 2)).toHaveLength(2);
  });

  test("input salah 400, id tidak ada 404", async () => {
    for (const json of [{}, { geser: 2 }, { geser: "1" }, { geser: 0 }]) {
      expect((await kirim("PATCH", "/1/urutan", json)).status).toBe(400);
    }
    expect((await kirim("PUT", "/1", { nama: "" })).status).toBe(400);
    expect((await kirim("DELETE", "/sisi?id_gedung=1&lantai=1")).status).toBe(400);
    for (const id of ["99", "abc"]) {
      expect((await kirim("PUT", `/${id}`, { nama: "X" })).status).toBe(404);
      expect((await kirim("PATCH", `/${id}/urutan`, { geser: 1 })).status).toBe(404);
      expect((await kirim("DELETE", `/${id}`)).status).toBe(404);
    }
  });
});

test("belum login dibalas 401, siswa yang mengubah dibalas 403", async () => {
  expect((await panggil("GET", "/ruangan")).status).toBe(401);
  expect((await panggil("GET", "/ruangan/denah")).status).toBe(401);
  for (const [method, path] of [
    ["POST", "/gedung"],
    ["PUT", "/gedung/1"],
    ["POST", ""],
    ["POST", "/kelas"],
    ["POST", "/lorong"],
    ["PUT", "/1"],
    ["PATCH", "/1/urutan"],
    ["DELETE", "/1"],
    ["DELETE", "/sisi?id_gedung=1&lantai=1&sisi=bawah"],
  ] as const) {
    expect((await panggil(method, `/ruangan${path}`, { json: {} })).status).toBe(401);
    expect((await kirim(method, path, {}, siswa)).status).toBe(403);
  }
});
