import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import type { Status } from "../src/modules/aspirasi/aspirasi.repository";
import { cookieLogin, isiAkunTes, isiRuanganTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const ani = await cookieLogin("siswa", "0011");
const budi = await cookieLogin("siswa", "0022");

const dukung = (id: number | string, cookie: string | undefined = budi) =>
  panggil("PUT", `/aspirasi/${id}/dukungan`, { cookie });
const batal = (id: number | string, cookie: string | undefined = budi) =>
  panggil("DELETE", `/aspirasi/${id}/dukungan`, { cookie });
const sekitar = async (query = "", cookie = budi) => {
  const { status, isi } = await panggil("GET", `/aspirasi/sekitar?${query}`, { cookie });
  expect(status).toBe(200);
  return isi;
};
const idSekitar = async (query = "", cookie = budi) =>
  (await sekitar(query, cookie)).data.map((baris: { id_aspirasi: number }) => baris.id_aspirasi);

async function isiAspirasi(nis: string, status: Status, idRuangan: number | null = 1) {
  await sql`
    WITH pelaporan AS (
      INSERT INTO input_aspirasi (nis, id_kategori, id_ruangan, lokasi, ket, foto, dibuat_pada)
      VALUES (${nis}, 1, ${idRuangan}, 'Ruang 4, Gedung 1 lantai 1', 'AC mati', 'foto-ani.png',
              now() - interval '1 day')
      RETURNING id_pelaporan
    ), baru AS (
      INSERT INTO aspirasi (id_pelaporan, status, feedback)
      SELECT id_pelaporan, ${status}, 'Umpan balik untuk pelapor' FROM pelaporan
      RETURNING id_aspirasi
    )
    INSERT INTO histori_aspirasi (id_aspirasi, status, catatan)
    SELECT id_aspirasi, ${status}, 'Catatan untuk pelapor' FROM baru
  `;
}

// Id 1 sampai 4 milik Ani, id 5 milik Budi.
beforeEach(async () => {
  await isiAkunTes();
  await isiRuanganTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC')`;
  await sql`INSERT INTO siswa (nis, nama, kelas, password) VALUES ('0033', 'Cici', 'X TKJ', 'x')`;
  await isiAspirasi("0011", "Menunggu");
  await isiAspirasi("0011", "Proses", 3);
  await isiAspirasi("0011", "Selesai");
  await isiAspirasi("0011", "Menunggu", null);
  await isiAspirasi("0022", "Menunggu");
});

describe("aspirasi sekitar", () => {
  test("hanya milik siswa lain yang belum Selesai", async () => {
    expect(await idSekitar()).toEqual([4, 2, 1]);
    expect(await idSekitar("", ani)).toEqual([5]);
  });

  test("isinya tepat yang boleh dilihat siswa lain", async () => {
    await dukung(1);
    const isi = await sekitar();
    expect(isi.meta).toEqual({ total: 3, halaman: 1, per_halaman: 10 });
    expect(isi.data[0]).toEqual({
      id_aspirasi: 1,
      id_ruangan: 1,
      nama_ruangan: "Ruang 4",
      label_ruangan: "4",
      lokasi: "Ruang 4, Gedung 1 lantai 1",
      id_kategori: 1,
      ket_kategori: "AC",
      ket: "AC mati",
      dibuat_pada: expect.any(String),
      status: "Menunggu",
      jumlah_dukungan: 1,
      sudah_ikut: true,
    });
  });

  test("tidak memuat nama, NIS, kelas, foto, umpan balik, atau catatan milik siswa lain", async () => {
    const json = JSON.stringify(await sekitar());
    for (const rahasia of ["Ani", "0011", "X RPL", "foto", "Umpan balik", "Catatan", "admin"]) {
      expect(json).not.toContain(rahasia);
    }
  });

  test("detail dan foto tetap tertutup, walaupun sudah ikut mendukung", async () => {
    await dukung(1);
    expect((await panggil("GET", "/aspirasi/1", { cookie: budi })).status).toBe(404);
    expect((await panggil("GET", "/aspirasi/1/foto", { cookie: budi })).status).toBe(404);
  });

  test("yang paling banyak didukung di atas", async () => {
    await sql`INSERT INTO dukungan (id_aspirasi, nis) VALUES (1, '0033'), (1, '0022'), (2, '0033')`;
    const { data } = await sekitar();
    const ringkas = data.map(
      (baris: { id_aspirasi: number; jumlah_dukungan: number; sudah_ikut: boolean }) => [
        baris.id_aspirasi,
        baris.jumlah_dukungan,
        baris.sudah_ikut,
      ],
    );
    expect(ringkas).toEqual([
      [1, 2, true],
      [2, 1, false],
      [4, 0, false],
    ]);
  });

  test("bisa disaring per ruangan dan dibagi halaman", async () => {
    expect(await idSekitar("id_ruangan=3")).toEqual([2]);
    expect(await idSekitar("id_ruangan=99")).toEqual([]);
    expect(await idSekitar("per_halaman=2&halaman=2")).toEqual([1]);
    expect((await sekitar("id_ruangan=1&per_halaman=1")).meta.total).toBe(1);
  });

  // Pengingat di form lapor mengambil datanya dari sini.
  test("yang sudah Selesai tidak muncul lagi, dan barangnya bisa dilaporkan lagi", async () => {
    await sql`UPDATE aspirasi SET status = 'Selesai'`;
    expect(await idSekitar("id_ruangan=1")).toEqual([]);

    const form = new FormData();
    form.append("id_kategori", "1");
    form.append("id_ruangan", "1");
    form.append("ket", "AC mati lagi");
    const { status, isi } = await panggil("POST", "/aspirasi", { cookie: ani, form });
    expect(status).toBe(201);
    expect(await idSekitar("id_ruangan=1")).toEqual([isi.data.id_aspirasi]);
  });

  test("query salah 400, belum login 401, admin 403", async () => {
    for (const query of ["id_ruangan=lab", "halaman=0", "per_halaman=101"]) {
      const { status } = await panggil("GET", `/aspirasi/sekitar?${query}`, { cookie: budi });
      expect(status).toBe(400);
    }
    expect((await panggil("GET", "/aspirasi/sekitar")).status).toBe(401);
    expect((await panggil("GET", "/aspirasi/sekitar", { cookie: admin })).status).toBe(403);
  });
});

describe("saya juga", () => {
  test("ikut dan batal, dan hasilnya sama walaupun diulang", async () => {
    for (let kali = 1; kali <= 2; kali++) {
      const { status, isi } = await dukung(1);
      expect(status).toBe(200);
      expect(isi.data).toEqual({ id_aspirasi: 1, jumlah_dukungan: 1, sudah_ikut: true });
    }
    for (let kali = 1; kali <= 2; kali++) {
      const { status, isi } = await batal(1);
      expect(status).toBe(200);
      expect(isi.data).toEqual({ id_aspirasi: 1, jumlah_dukungan: 0, sudah_ikut: false });
    }
  });

  test("tombol yang ditekan berkali-kali bersamaan tetap dihitung satu", async () => {
    const hasil = await Promise.all([dukung(1), dukung(1), dukung(1), dukung(1)]);
    expect(hasil.map(({ status }) => status)).toEqual([200, 200, 200, 200]);
    expect((await sekitar()).data[0].jumlah_dukungan).toBe(1);
  });

  test("membatalkan tidak menghapus dukungan siswa lain", async () => {
    await sql`INSERT INTO dukungan (id_aspirasi, nis) VALUES (1, '0033')`;
    await dukung(1);
    expect((await batal(1)).isi.data.jumlah_dukungan).toBe(1);
  });

  test("aspirasi sendiri dan yang sudah Selesai ditolak 409", async () => {
    for (const aksi of [dukung, batal]) {
      const sendiri = await aksi(5);
      expect(sendiri.status).toBe(409);
      expect(sendiri.isi.message).toContain("aspirasi kamu sendiri");
      const selesai = await aksi(3);
      expect(selesai.status).toBe(409);
      expect(selesai.isi.message).toContain("sudah Selesai");
    }
    expect(await sql`SELECT * FROM dukungan`).toHaveLength(0);
  });

  test("id yang tidak ada 404, akun yang sudah dihapus 401", async () => {
    for (const id of [99, "abc"]) {
      expect((await dukung(id)).status).toBe(404);
      expect((await batal(id)).status).toBe(404);
    }
    expect((await dukung(1, await cookieLogin("siswa", "0099"))).status).toBe(401);
  });

  test("belum login 401, admin 403", async () => {
    for (const method of ["PUT", "DELETE"]) {
      expect((await panggil(method, "/aspirasi/1/dukungan")).status).toBe(401);
      expect((await panggil(method, "/aspirasi/1/dukungan", { cookie: admin })).status).toBe(403);
    }
  });
});
