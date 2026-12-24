import { beforeAll, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import { simpanAspirasi } from "../src/modules/aspirasi/aspirasi.repository";
import { cookieLogin, isiAkunTes, isiRuanganTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const pemilik = await cookieLogin("siswa", "0011");
const siswaLain = await cookieLogin("siswa", "0022");

beforeAll(async () => {
  await isiAkunTes();
  await isiRuanganTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC')`;
  const data = { idKategori: 1, idRuangan: 1, ket: "Rusak", foto: null };
  await simpanAspirasi({ ...data, nis: "0011" });
  await simpanAspirasi({ ...data, nis: "0022" });
  await panggil("PATCH", "/aspirasi/1/status", { cookie: admin, json: { status: "Proses" } });
  await panggil("POST", "/aspirasi/1/progres", { cookie: admin, json: { catatan: "Dibongkar" } });
  await panggil("PATCH", "/aspirasi/1/status", {
    cookie: admin,
    json: { status: "Selesai", feedback: "Sudah dingin" },
  });
});

describe("detail aspirasi", () => {
  test("pemilik dan admin melihat data beserta histori dari yang paling lama", async () => {
    for (const cookie of [pemilik, admin]) {
      const { status, isi } = await panggil("GET", "/aspirasi/1", { cookie });
      expect(status).toBe(200);
      expect(isi.data).toMatchObject({
        id_aspirasi: 1,
        nis: "0011",
        nama_siswa: "Ani",
        ket_kategori: "AC",
        id_ruangan: 1,
        nama_ruangan: "Ruang 4",
        lokasi: "Ruang 4, Gedung 1 lantai 1",
        jumlah_dukungan: 0,
        status: "Selesai",
        feedback: "Sudah dingin",
      });
      const ringkas = isi.data.histori.map(
        (h: { status: string; catatan: string | null; nama_admin: string | null }) => [
          h.status,
          h.catatan,
          h.nama_admin,
        ],
      );
      expect(ringkas).toEqual([
        ["Menunggu", null, null],
        ["Proses", null, "Petugas Tes"],
        ["Proses", "Dibongkar", "Petugas Tes"],
        ["Selesai", "Sudah dingin", "Petugas Tes"],
      ]);
    }
  });

  test("histori aspirasi lain tidak ikut terbawa", async () => {
    const { isi } = await panggil("GET", "/aspirasi/2", { cookie: siswaLain });
    expect(isi.data.histori).toHaveLength(1);
  });

  test("siswa lain mendapat 404 yang sama seperti aspirasi yang tidak ada", async () => {
    const milikOrang = await panggil("GET", "/aspirasi/1", { cookie: siswaLain });
    const tidakAda = await panggil("GET", "/aspirasi/99", { cookie: siswaLain });
    expect(milikOrang.status).toBe(404);
    expect(milikOrang.isi).toEqual(tidakAda.isi);
  });

  test("id yang salah dibalas 404, belum login dibalas 401", async () => {
    expect((await panggil("GET", "/aspirasi/abc", { cookie: admin })).status).toBe(404);
    expect((await panggil("GET", "/aspirasi/1")).status).toBe(401);
  });
});
