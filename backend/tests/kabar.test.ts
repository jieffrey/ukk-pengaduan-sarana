import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import { simpanAspirasi } from "../src/modules/aspirasi/aspirasi.repository";
import type { Kabar } from "../src/modules/kabar/kabar.repository";
import { cookieLogin, isiAkunTes, isiRuanganTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const ani = await cookieLogin("siswa", "0011");
const budi = await cookieLogin("siswa", "0022");

const kabar = async (cookie: string) => {
  const { status, isi } = await panggil("GET", "/kabar", { cookie });
  expect(status).toBe(200);
  return isi as { data: Kabar[]; meta: { belum_dibaca: number } };
};
const ringkas = async (cookie: string) =>
  (await kabar(cookie)).data.map((k) => [k.id_aspirasi, k.status, k.status_berubah, k.catatan]);

const ubahStatus = (id: number, status: string, feedback?: string) =>
  panggil("PATCH", `/aspirasi/${id}/status`, { cookie: admin, json: { status, feedback } });
const progres = (id: number, catatan: string) =>
  panggil("POST", `/aspirasi/${id}/progres`, { cookie: admin, json: { catatan } });
const dukung = (id: number, cookie: string) =>
  panggil("PUT", `/aspirasi/${id}/dukungan`, { cookie });

// Aspirasi 1 milik Ani, aspirasi 2 milik Budi.
beforeEach(async () => {
  await isiAkunTes();
  await isiRuanganTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC')`;
  for (const nis of ["0011", "0022"]) {
    await simpanAspirasi({
      nis,
      idKategori: 1,
      idRuangan: 1,
      ket: "Rusak",
      foto: `foto-${nis}.png`,
    });
  }
});

describe("GET /kabar", () => {
  test("pemilik mendapat perubahan status dan catatan, dari yang terbaru", async () => {
    await ubahStatus(1, "Proses", "Teknisi besok");
    await progres(1, "Suku cadang datang");
    expect(await ringkas(ani)).toEqual([
      [1, "Proses", false, "Suku cadang datang"],
      [1, "Proses", true, "Teknisi besok"],
    ]);
    expect((await kabar(ani)).data[0]).toEqual({
      id_histori: 4,
      id_aspirasi: 1,
      milik_sendiri: true,
      ket_kategori: "AC",
      nama_ruangan: "Ruang 4",
      label_ruangan: "4",
      lokasi: "Ruang 4, Gedung 1 lantai 1",
      status: "Proses",
      status_berubah: false,
      catatan: "Suku cadang datang",
      dibuat_pada: expect.any(String),
      belum_dibaca: true,
    });
  });

  test("pendukung hanya mendapat perubahan status, tanpa catatannya", async () => {
    await dukung(1, budi);
    await ubahStatus(1, "Proses", "Teknisi menghubungi Ani");
    await progres(1, "Kunci ruangan dititip ke Ani");
    await ubahStatus(1, "Selesai", "Sudah diterima Ani");
    expect(await ringkas(budi)).toEqual([
      [1, "Selesai", true, null],
      [1, "Proses", true, null],
    ]);
    expect((await kabar(budi)).data[0]?.milik_sendiri).toBe(false);
  });

  test("tidak memuat nama, NIS, kelas, foto, atau catatan milik siswa lain", async () => {
    await dukung(1, budi);
    await ubahStatus(1, "Proses", "Teknisi menghubungi Ani");
    await progres(1, "Kunci ruangan dititip ke Ani");
    const json = JSON.stringify(await kabar(budi));
    for (const rahasia of ["Ani", "0011", "X RPL", "foto", "Teknisi", "Kunci"]) {
      expect(json).not.toContain(rahasia);
    }
  });

  test("aspirasi siswa lain yang tidak didukung tidak ikut", async () => {
    await ubahStatus(1, "Proses");
    expect(await ringkas(budi)).toEqual([]);
  });

  test("perubahan sebelum mendukung dan setelah batal tidak ikut", async () => {
    await ubahStatus(1, "Proses");
    await dukung(1, budi);
    expect(await ringkas(budi)).toEqual([]);
    await ubahStatus(1, "Selesai", "Beres");
    expect(await ringkas(budi)).toEqual([[1, "Selesai", true, null]]);
    await sql`DELETE FROM dukungan`;
    expect(await ringkas(budi)).toEqual([]);
  });

  test("laporan siswa dan penilaiannya bukan kabar, tapi proses berikutnya iya", async () => {
    expect(await ringkas(ani)).toEqual([]);
    await ubahStatus(1, "Selesai", "Beres");
    await panggil("POST", "/aspirasi/1/penilaian", {
      cookie: ani,
      json: { beres: false, alasan: "Mati lagi" },
    });
    await ubahStatus(1, "Selesai", "Diganti baru");
    expect(await ringkas(ani)).toEqual([
      [1, "Selesai", true, "Diganti baru"],
      [1, "Selesai", true, "Beres"],
    ]);
  });
});

describe("belum dibaca", () => {
  test("berkurang setelah ditandai, dan bertambah lagi kalau ada kabar baru", async () => {
    await ubahStatus(1, "Proses");
    expect((await kabar(ani)).meta.belum_dibaca).toBe(1);
    expect((await panggil("POST", "/kabar/dibaca", { cookie: ani })).status).toBe(200);
    const sesudah = await kabar(ani);
    expect(sesudah.meta.belum_dibaca).toBe(0);
    expect(sesudah.data[0]?.belum_dibaca).toBe(false);

    await progres(1, "Hampir selesai");
    const lagi = await kabar(ani);
    expect(lagi.meta.belum_dibaca).toBe(1);
    expect(lagi.data.map((baris) => baris.belum_dibaca)).toEqual([true, false]);
  });

  test("menandai kabar sendiri tidak mengubah milik siswa lain", async () => {
    await ubahStatus(2, "Proses");
    await panggil("POST", "/kabar/dibaca", { cookie: ani });
    expect((await kabar(budi)).meta.belum_dibaca).toBe(1);
  });

  test("dikirim paling banyak 30, tapi yang belum dibaca dihitung semua", async () => {
    await sql`
      INSERT INTO histori_aspirasi (id_aspirasi, id_admin, status, catatan)
      SELECT 1, 1, 'Proses', 'Catatan ' || nomor FROM generate_series(1, 34) nomor
    `;
    const { data, meta } = await kabar(ani);
    expect(data).toHaveLength(30);
    expect(data[0]?.catatan).toBe("Catatan 34");
    expect(meta.belum_dibaca).toBe(34);
  });
});

test("belum login 401, admin 403", async () => {
  expect((await panggil("GET", "/kabar")).status).toBe(401);
  expect((await panggil("POST", "/kabar/dibaca")).status).toBe(401);
  expect((await panggil("GET", "/kabar", { cookie: admin })).status).toBe(403);
  expect((await panggil("POST", "/kabar/dibaca", { cookie: admin })).status).toBe(403);
});
