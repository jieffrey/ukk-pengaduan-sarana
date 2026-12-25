import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import { cookieLogin, isiAkunTes, isiRuanganTes, panggil, pasangPanel } from "./bantu";

const admin = await cookieLogin("admin", "1");
const siswa = await cookieLogin("siswa", "0011");

const tambah = (id_ruangan: unknown) =>
  panggil("POST", "/perangkat", { cookie: admin, json: { id_ruangan } });
const daftar = async () => (await panggil("GET", "/perangkat", { cookie: admin })).isi.data;
const cobaKunci = async (kunci: string) =>
  (await panggil("GET", "/panel", { headers: { "X-Kunci-Alat": kunci } })).status;

// Id 1: Ruang 4. Id 2: lorong. Id 3: Lab RPL.
beforeEach(async () => {
  await isiAkunTes();
  await isiRuanganTes();
});

describe("perangkat", () => {
  test("kuncinya hanya ada di balasan saat dibuat, dan yang disimpan hanya hash-nya", async () => {
    const { status, isi } = await tambah(1);
    expect(status).toBe(201);
    expect(isi.data).toEqual({ id_perangkat: 1, kunci: expect.stringMatching(/^[0-9a-f]{64}$/) });

    const { kunci } = isi.data;
    const hash = new Bun.CryptoHasher("sha256").update(kunci).digest("hex");
    const [baris] = await sql`SELECT * FROM perangkat`;
    expect(baris?.kunci_hash).toBe(hash);
    expect(JSON.stringify(baris)).not.toContain(kunci);

    const json = JSON.stringify(await daftar());
    for (const rahasia of [kunci, hash, "kunci"]) expect(json).not.toContain(rahasia);
  });

  test("daftarnya urut sesuai letak ruangan", async () => {
    await tambah(3);
    await tambah(1);
    expect(await daftar()).toEqual([
      {
        id_perangkat: 2,
        id_ruangan: 1,
        nama_ruangan: "Ruang 4",
        lokasi: "Ruang 4, Gedung 1 lantai 1",
        tersambung: false,
        terakhir_aktif: null,
        kartu_asing: null,
        kartu_asing_pada: null,
      },
      expect.objectContaining({ id_perangkat: 1, nama_ruangan: "Lab RPL" }),
    ]);
  });

  test("tersambung kalau panelnya aktif dalam 30 detik terakhir", async () => {
    const headers = await pasangPanel(1);
    await panggil("GET", "/panel", { headers });
    expect((await daftar())[0]).toMatchObject({
      tersambung: true,
      terakhir_aktif: expect.any(String),
    });
    for (const [detik, tersambung] of [
      [25, true],
      [31, false],
    ] as const) {
      await sql`UPDATE perangkat SET terakhir_aktif = now() - ${detik} * interval '1 second'`;
      expect((await daftar())[0].tersambung).toBe(tersambung);
    }
  });

  test("kunci yang diganti langsung ditolak, dan kunci barunya jalan", async () => {
    const lama = (await tambah(1)).isi.data.kunci;
    expect(await cobaKunci(lama)).toBe(200);

    const { status, isi } = await panggil("POST", "/perangkat/1/kunci", { cookie: admin });
    expect(status).toBe(200);
    expect(isi.data).toEqual({ id_perangkat: 1, kunci: expect.stringMatching(/^[0-9a-f]{64}$/) });
    expect(isi.data.kunci).not.toBe(lama);
    expect(await cobaKunci(lama)).toBe(401);
    expect(await cobaKunci(isi.data.kunci)).toBe(200);
  });

  test("panel yang dihapus langsung ditolak, dan laporannya tetap ada", async () => {
    const headers = await pasangPanel(1);
    await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC')`;
    await sql`UPDATE siswa SET uid_kartu = '01:02:03:04' WHERE nis = '0011'`;
    const json = { uid: "01:02:03:04", barang: "ac" };
    expect((await panggil("POST", "/panel/laporan", { headers, json })).status).toBe(201);

    const hapus = await panggil("DELETE", "/perangkat/1", { cookie: admin });
    expect([hapus.status, hapus.isi]).toEqual([200, { data: null }]);
    expect(await cobaKunci(headers["X-Kunci-Alat"])).toBe(401);
    expect(await sql`SELECT * FROM input_aspirasi`).toHaveLength(1);
  });

  test("ruangan yang dihapus ikut menghapus panelnya", async () => {
    const headers = await pasangPanel(1);
    expect((await panggil("DELETE", "/ruangan/1", { cookie: admin })).status).toBe(200);
    expect(await daftar()).toEqual([]);
    expect(await cobaKunci(headers["X-Kunci-Alat"])).toBe(401);
  });

  test("satu ruangan satu panel, dan lorong tidak bisa dipasangi", async () => {
    await tambah(1);
    const dobel = await tambah(1);
    expect(dobel.status).toBe(409);
    expect(dobel.isi.message).toContain("sudah punya panel");
    // Id 2 lorong, 99 tidak ada.
    for (const id of [2, 99, 0, "lab", undefined]) expect((await tambah(id)).status).toBe(400);
    expect(await daftar()).toHaveLength(1);
  });

  test("panel yang tidak ada dibalas 404", async () => {
    for (const id of ["99", "abc"]) {
      expect((await panggil("POST", `/perangkat/${id}/kunci`, { cookie: admin })).status).toBe(404);
      expect((await panggil("DELETE", `/perangkat/${id}`, { cookie: admin })).status).toBe(404);
    }
  });

  test("belum login dan alat dibalas 401, siswa 403", async () => {
    const headers = await pasangPanel(1);
    for (const [method, path] of [
      ["GET", "/perangkat"],
      ["POST", "/perangkat"],
      ["POST", "/perangkat/1/kunci"],
      ["DELETE", "/perangkat/1"],
    ] as const) {
      const json = method === "POST" ? { id_ruangan: 3 } : undefined;
      expect((await panggil(method, path, { json })).status).toBe(401);
      expect((await panggil(method, path, { json, headers })).status).toBe(401);
      expect((await panggil(method, path, { json, cookie: siswa })).status).toBe(403);
    }
    expect(await cobaKunci(headers["X-Kunci-Alat"])).toBe(200);
  });
});
