import { beforeEach, describe, expect, spyOn, test } from "bun:test";
import { sql } from "../src/db/client";
import type { Status } from "../src/modules/aspirasi/aspirasi.repository";
import {
  cookieLogin,
  denganHistoriGagal,
  isiAkunTes,
  isiRuanganTes,
  panggil,
  pasangPanel,
} from "./bantu";

const admin = await cookieLogin("admin", "1");
const ani = await cookieLogin("siswa", "0011");
const KARTU_ANI = "01:02:03:04";
const KARTU_BUDI = "11:22:33:44";
const KARTU_CICI = "0A:1B:2C:3D";

// Panel di Ruang 4, dipasang lagi sebelum tiap test.
let panel: { "X-Kunci-Alat": string };

const ambilStatus = async () => {
  const { status, isi } = await panggil("GET", "/panel", { headers: panel });
  expect(status).toBe(200);
  return isi.data.status;
};
const tempel = (uid: unknown) => panggil("POST", "/panel/kartu", { headers: panel, json: { uid } });
const lapor = (uid: unknown, barang: unknown = "ac") =>
  panggil("POST", "/panel/laporan", { headers: panel, json: { uid, barang } });
const jumlahLaporan = async () => (await sql`SELECT count(*)::int AS n FROM aspirasi`)[0]?.n;

type Isi = { nis?: string; kategori?: string; status?: Status; hari?: number; ruangan?: number };

/** Mengisi satu laporan langsung di database. Output: id_aspirasi. */
async function isiLaporan(isi: Isi = {}): Promise<number> {
  const { nis = "0011", kategori = "AC", status = "Menunggu", hari = 1, ruangan = 1 } = isi;
  const [baris] = await sql`
    WITH pelaporan AS (
      INSERT INTO input_aspirasi (nis, id_kategori, id_ruangan, lokasi, ket, dibuat_pada)
      SELECT ${nis}, id_kategori, ${ruangan}::int, 'x', 'Dari aplikasi', now() - ${hari} * interval '1 day'
      FROM kategori WHERE ket_kategori = ${kategori}
      RETURNING id_pelaporan
    )
    INSERT INTO aspirasi (id_pelaporan, status) SELECT id_pelaporan, ${status} FROM pelaporan
    RETURNING id_aspirasi
  `;
  return baris?.id_aspirasi;
}

beforeEach(async () => {
  await isiAkunTes();
  await isiRuanganTes();
  await sql`
    INSERT INTO kategori (ket_kategori)
    VALUES ('AC'), ('Lampu'), ('Proyektor'), ('Meja/Kursi'), ('Lainnya')
  `;
  await sql`UPDATE siswa SET uid_kartu = ${KARTU_ANI} WHERE nis = '0011'`;
  await sql`UPDATE siswa SET uid_kartu = ${KARTU_BUDI} WHERE nis = '0022'`;
  await sql`
    INSERT INTO siswa (nis, nama, kelas, password, uid_kartu)
    VALUES ('0033', 'Cici', 'X TKJ', 'x', ${KARTU_CICI})
  `;
  panel = await pasangPanel(1);
});

describe("kunci alat", () => {
  test("tanpa kunci, kunci salah, dan login siswa atau admin dibalas 401", async () => {
    for (const [method, path] of [
      ["GET", "/panel"],
      ["POST", "/panel/kartu"],
      ["POST", "/panel/laporan"],
    ] as const) {
      const json = method === "POST" ? { uid: KARTU_ANI, barang: "ac" } : undefined;
      const salah = { "X-Kunci-Alat": "a".repeat(64) };
      for (const opsi of [{}, { headers: salah }, { cookie: ani }, { cookie: admin }]) {
        const { status, isi } = await panggil(method, path, { json, ...opsi });
        expect(status).toBe(401);
        expect(isi).toEqual({ message: "Kunci alat salah atau sudah diganti" });
      }
    }
    expect(await jumlahLaporan()).toBe(0);
  });

  test("tidak bisa dipakai di endpoint siswa dan admin", async () => {
    await isiLaporan();
    for (const [method, path] of [
      ["GET", "/auth/me"],
      ["GET", "/kategori"],
      ["GET", "/aspirasi/saya"],
      ["GET", "/aspirasi/sekitar"],
      ["PUT", "/aspirasi/1/dukungan"],
      ["GET", "/kabar"],
      ["GET", "/aspirasi"],
      ["GET", "/aspirasi/1"],
      ["PATCH", "/aspirasi/1/status"],
      ["GET", "/siswa"],
      ["GET", "/dashboard"],
    ] as const) {
      expect((await panggil(method, path, { headers: panel })).status).toBe(401);
    }
  });

  test("tiap permintaan mencatat waktu aktifnya, termasuk yang ditolak", async () => {
    const aktif = async () => (await sql`SELECT terakhir_aktif FROM perangkat`)[0]?.terakhir_aktif;
    expect(await aktif()).toBeNull();
    let sebelumnya = 0;
    for (const minta of [ambilStatus, () => tempel("AA:BB:CC:DD"), () => lapor(KARTU_ANI, "x")]) {
      await minta();
      const sekarang = (await aktif()).getTime();
      expect(sekarang).toBeGreaterThan(sebelumnya);
      sebelumnya = sekarang;
    }
  });
});

describe("status panel", () => {
  test("mengikuti laporan yang belum Selesai", async () => {
    const kosong = { ac: null, lampu: null, proyektor: null, meja_kursi: null };
    const awal = await panggil("GET", "/panel", { headers: panel });
    expect(awal.isi).toEqual({ data: { ruangan: "Ruang 4", status: kosong } });

    await isiLaporan({ kategori: "AC" });
    await isiLaporan({ kategori: "Proyektor", status: "Proses" });
    await isiLaporan({ kategori: "Meja/Kursi", status: "Selesai" });
    expect(await ambilStatus()).toEqual({ ...kosong, ac: "Menunggu", proyektor: "Proses" });
  });

  test("yang Proses dipakai lebih dulu", async () => {
    await isiLaporan({ hari: 5 });
    await isiLaporan({ hari: 1, status: "Proses" });
    expect((await ambilStatus()).ac).toBe("Proses");
  });

  test("laporan di ruangan lain dan kategori Lainnya tidak dihitung", async () => {
    await isiLaporan({ ruangan: 3 });
    await isiLaporan({ kategori: "Lainnya" });
    expect(Object.values(await ambilStatus())).toEqual([null, null, null, null]);
  });

  test("kategori yang diganti namanya menjadi null", async () => {
    await isiLaporan();
    await sql`UPDATE kategori SET ket_kategori = 'Pendingin' WHERE ket_kategori = 'AC'`;
    expect((await ambilStatus()).ac).toBeNull();
  });
});

describe("kartu", () => {
  test("kartu terdaftar dibalas nama pemiliknya saja", async () => {
    for (const uid of [KARTU_ANI, "01 02 03 04", "01020304"]) {
      const { status, isi } = await tempel(uid);
      expect(status).toBe(200);
      expect(isi).toEqual({ data: { nama: "Ani" } });
    }
  });

  test("kartu asing dibalas 404, dan yang terakhir dicatat di panel itu saja", async () => {
    await pasangPanel(3);
    const daftar = async () => (await panggil("GET", "/perangkat", { cookie: admin })).isi.data;
    for (const uid of ["AA:BB:CC:DD", "aa bb cc ee"]) {
      const { status, isi } = await tempel(uid);
      expect(status).toBe(404);
      expect(isi.message).toContain("tidak terdaftar");
    }
    const [ruang4, labRpl] = await daftar();
    expect(ruang4).toMatchObject({
      kartu_asing: "AA:BB:CC:EE",
      kartu_asing_pada: expect.any(String),
    });
    expect(labRpl).toMatchObject({ kartu_asing: null, kartu_asing_pada: null });

    // Begitu didaftarkan ke siswa, kartunya bukan kartu asing lagi.
    const json = { nama: "Cici", kelas: "X TKJ", uid_kartu: ruang4.kartu_asing };
    await panggil("PUT", "/siswa/0033", { cookie: admin, json });
    expect((await daftar())[0]).toMatchObject({ kartu_asing: null, kartu_asing_pada: null });
    expect((await tempel("AA:BB:CC:EE")).isi).toEqual({ data: { nama: "Cici" } });
  });

  test("kartu yang kosong atau salah bentuk ditolak 400 dan tidak dicatat", async () => {
    for (const uid of [undefined, null, "", 1234, "01:02:03", "kartu"]) {
      expect((await tempel(uid)).status).toBe(400);
    }
    const { status } = await panggil("POST", "/panel/kartu", { headers: panel });
    expect(status).toBe(400);
    expect((await sql`SELECT kartu_asing FROM perangkat`)[0]?.kartu_asing).toBeNull();
  });
});

describe("laporan dari panel", () => {
  test("barang yang belum dilaporkan jadi laporan baru, sama seperti dari aplikasi", async () => {
    const { status, isi } = await lapor(KARTU_ANI, "meja_kursi");
    expect(status).toBe(201);
    expect(isi).toEqual({ data: { hasil: "dilaporkan", jumlah: 1 } });

    const detail = await panggil("GET", "/aspirasi/1", { cookie: ani });
    expect(detail.isi.data).toMatchObject({
      nis: "0011",
      ket_kategori: "Meja/Kursi",
      nama_ruangan: "Ruang 4",
      lokasi: "Ruang 4, Gedung 1 lantai 1",
      ket: "Dilaporkan lewat panel di ruangan.",
      ada_foto: false,
      status: "Menunggu",
      jumlah_dukungan: 0,
      histori: [{ status: "Menunggu", catatan: null, nama_admin: null }],
    });
    expect((await ambilStatus()).meja_kursi).toBe("Menunggu");
  });

  test("barang yang sudah dilaporkan diikuti, dan jumlahnya termasuk pelapor", async () => {
    await isiLaporan();
    const budi = await lapor(KARTU_BUDI);
    expect(budi.status).toBe(200);
    expect(budi.isi).toEqual({ data: { hasil: "ikut", jumlah: 2 } });
    expect((await lapor(KARTU_CICI)).isi).toEqual({ data: { hasil: "ikut", jumlah: 3 } });
    expect(await jumlahLaporan()).toBe(1);
  });

  test("yang diikuti laporan yang Proses dulu, lalu yang paling lama", async () => {
    const diikuti = async () =>
      (await sql`SELECT id_aspirasi FROM dukungan`).map((d) => d.id_aspirasi);
    const baru = await isiLaporan({ hari: 1 });
    const lama = await isiLaporan({ hari: 9 });
    await lapor(KARTU_BUDI);
    expect(await diikuti()).toEqual([lama]);

    await sql`DELETE FROM dukungan`;
    await sql`UPDATE aspirasi SET status = 'Proses' WHERE id_aspirasi = ${baru}`;
    await lapor(KARTU_BUDI);
    expect(await diikuti()).toEqual([baru]);
  });

  test("yang sudah melapor atau ikut di salah satu laporan aktif ditolak 409", async () => {
    // Laporan yang dipakai milik Cici. Ani dan Budi ada di laporan satunya.
    await isiLaporan({ nis: "0033", status: "Proses" });
    const lain = await isiLaporan({ nis: "0011" });
    await sql`INSERT INTO dukungan (id_aspirasi, nis) VALUES (${lain}, '0022')`;

    for (const uid of [KARTU_ANI, KARTU_BUDI, KARTU_CICI]) {
      const { status, isi } = await lapor(uid);
      expect(status).toBe(409);
      expect(isi).toEqual({ message: "Kamu sudah ikut di laporan ini" });
    }
    expect(await sql`SELECT * FROM dukungan`).toHaveLength(1);
    // Barang lain di ruangan yang sama tetap bisa dilaporkan.
    expect((await lapor(KARTU_ANI, "lampu")).status).toBe(201);
  });

  test("permintaan yang dikirim ulang tidak membuat laporan dobel", async () => {
    const bersamaan = await Promise.all(Array.from({ length: 5 }, () => lapor(KARTU_ANI)));
    expect(bersamaan.map(({ status }) => status).sort()).toEqual([201, 409, 409, 409, 409]);
    expect((await lapor(KARTU_ANI)).status).toBe(409);
    expect(await jumlahLaporan()).toBe(1);
  });

  test("dua siswa yang menekan tombol bersamaan masuk ke satu laporan", async () => {
    const hasil = await Promise.all([lapor(KARTU_ANI), lapor(KARTU_BUDI)]);
    expect(hasil.map(({ status }) => status).sort()).toEqual([200, 201]);
    expect(await jumlahLaporan()).toBe(1);
    expect(await sql`SELECT * FROM dukungan`).toHaveLength(1);
  });

  test("setelah Selesai, tombol yang sama membuat laporan baru", async () => {
    await lapor(KARTU_ANI);
    await sql`UPDATE aspirasi SET status = 'Selesai'`;
    expect((await ambilStatus()).ac).toBeNull();
    expect((await lapor(KARTU_ANI)).isi).toEqual({ data: { hasil: "dilaporkan", jumlah: 1 } });
    expect(await jumlahLaporan()).toBe(2);
  });

  test("ruangannya dari panel, bukan dari isi permintaan", async () => {
    const json = { uid: KARTU_ANI, barang: "ac", id_ruangan: 3, ruangan: "Lab RPL" };
    expect((await panggil("POST", "/panel/laporan", { headers: panel, json })).status).toBe(201);
    expect((await sql`SELECT id_ruangan FROM input_aspirasi`)[0]?.id_ruangan).toBe(1);
  });

  test("kategori yang dihapus atau diganti namanya ditolak 400", async () => {
    await sql`DELETE FROM kategori WHERE ket_kategori = 'Lampu'`;
    await sql`UPDATE kategori SET ket_kategori = 'Pendingin' WHERE ket_kategori = 'AC'`;
    for (const barang of ["lampu", "ac"]) {
      const { status, isi } = await lapor(KARTU_ANI, barang);
      expect(status).toBe(400);
      expect(isi.message).toContain("sudah dihapus atau diganti namanya");
    }
    expect(await jumlahLaporan()).toBe(0);
  });

  test("barang yang tidak dikenal ditolak 400, kartu asing 404", async () => {
    for (const barang of [null, "", 1, "AC", "kulkas", "lainnya", "constructor"]) {
      const { status, isi } = await lapor(KARTU_ANI, barang);
      expect(status).toBe(400);
      expect(isi.message).toBe("Barang harus salah satu dari ac, lampu, meja_kursi, proyektor");
    }
    expect((await lapor("kartu")).status).toBe(400);
    expect((await lapor("AA:BB:CC:DD")).status).toBe(404);
    expect((await sql`SELECT kartu_asing FROM perangkat`)[0]?.kartu_asing).toBe("AA:BB:CC:DD");
    expect(await jumlahLaporan()).toBe(0);
  });

  test("balasannya tidak memuat data siswa lain", async () => {
    await isiLaporan();
    const balasan = [await lapor(KARTU_BUDI), await lapor(KARTU_BUDI), await tempel(KARTU_BUDI)];
    balasan.push(await panggil("GET", "/panel", { headers: panel }));
    const json = JSON.stringify(balasan.map(({ isi }) => isi));
    for (const rahasia of ["Ani", "0011", "0022", "X RPL", "XI TKJ", "nis", KARTU_ANI]) {
      expect(json).not.toContain(rahasia);
    }
  });

  test("yang gagal tidak menghentikan laporan berikutnya, dan kuncinya tidak masuk log", async () => {
    const log = spyOn(console, "error").mockImplementation(() => {});
    await denganHistoriGagal(async () => {
      expect((await lapor(KARTU_ANI)).status).toBe(500);
    });
    const tercatat = Bun.inspect(log.mock.calls);
    log.mockRestore();
    expect(tercatat).toContain("sengaja digagalkan test");

    const [baris] = await sql`SELECT kunci_hash FROM perangkat`;
    for (const rahasia of [panel["X-Kunci-Alat"], baris?.kunci_hash]) {
      expect(tercatat).not.toContain(rahasia);
    }
    expect((await lapor(KARTU_ANI)).status).toBe(201);
  });
});
