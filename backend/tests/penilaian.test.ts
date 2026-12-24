import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import { simpanAspirasi } from "../src/modules/aspirasi/aspirasi.repository";
import { cookieLogin, denganHistoriGagal, isiAkunTes, isiRuanganTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const ani = await cookieLogin("siswa", "0011");
const budi = await cookieLogin("siswa", "0022");

const nilai = (json: unknown, cookie: string | undefined = ani, id: number | string = 1) =>
  panggil("POST", `/aspirasi/${id}/penilaian`, { cookie, json });
const ubahStatus = (json: unknown) =>
  panggil("PATCH", "/aspirasi/1/status", { cookie: admin, json });

const aspirasi = async () =>
  (await sql`SELECT status, feedback, dinilai_beres_pada FROM aspirasi`)[0];
const historiTerakhir = async () =>
  (await sql`SELECT status, catatan, id_admin FROM histori_aspirasi ORDER BY id_histori`).at(-1);

// Aspirasi 1 milik Ani, sudah Selesai dan belum dinilai.
beforeEach(async () => {
  await isiAkunTes();
  await isiRuanganTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC')`;
  await simpanAspirasi({ nis: "0011", idKategori: 1, idRuangan: 1, ket: "Rusak", foto: null });
  await ubahStatus({ status: "Selesai", feedback: "Keran diganti" });
});

describe("sudah beres", () => {
  test("mengisi waktu dinilai tanpa mengubah status dan histori", async () => {
    const { status, isi } = await nilai({ beres: true });
    expect(status).toBe(200);
    expect(isi.data).toEqual({
      id_aspirasi: 1,
      status: "Selesai",
      dinilai_beres_pada: expect.any(String),
    });
    expect(await aspirasi()).toMatchObject({ status: "Selesai", feedback: "Keran diganti" });
    expect(await historiTerakhir()).toMatchObject({ status: "Selesai", id_admin: 1 });
  });

  test("terkunci selamanya, untuk siswa maupun admin", async () => {
    await nilai({ beres: true });
    for (const json of [{ beres: true }, { beres: false, alasan: "Rusak lagi" }]) {
      const { status, isi } = await nilai(json);
      expect(status).toBe(409);
      expect(isi.message).toContain("sudah kamu nilai beres");
    }
    expect((await ubahStatus({ status: "Proses" })).status).toBe(409);
    expect((await ubahStatus({ status: "Menunggu" })).status).toBe(409);
    const progres = await panggil("POST", "/aspirasi/1/progres", {
      cookie: admin,
      json: { catatan: "Tambahan" },
    });
    expect(progres.status).toBe(409);
  });
});

describe("masih rusak", () => {
  test("kembali ke Menunggu, dan alasannya tercatat di histori tanpa admin", async () => {
    const { status, isi } = await nilai({ beres: false, alasan: " Menetes lagi " });
    expect(status).toBe(200);
    expect(isi.data).toEqual({ id_aspirasi: 1, status: "Menunggu", dinilai_beres_pada: null });
    expect(await aspirasi()).toEqual({
      status: "Menunggu",
      feedback: null,
      dinilai_beres_pada: null,
    });
    expect(await historiTerakhir()).toEqual({
      status: "Menunggu",
      catatan: "Menetes lagi",
      id_admin: null,
    });
  });

  test("bisa diproses lagi, lalu dinilai lagi", async () => {
    await nilai({ beres: false, alasan: "Menetes lagi" });
    expect((await ubahStatus({ status: "Proses" })).status).toBe(200);
    expect((await ubahStatus({ status: "Selesai", feedback: "Pipa diganti" })).status).toBe(200);
    expect((await nilai({ beres: true })).status).toBe(200);
  });

  test("alasan wajib diisi", async () => {
    for (const alasan of [undefined, null, "", "   ", "\n"]) {
      const { status, isi } = await nilai({ beres: false, alasan });
      expect(status).toBe(400);
      expect(isi.message).toContain("Alasan wajib diisi");
    }
    expect(await aspirasi()).toMatchObject({ status: "Selesai" });
  });

  test("kalau histori gagal disimpan, statusnya tetap Selesai", async () => {
    await denganHistoriGagal(async () => {
      expect((await nilai({ beres: false, alasan: "Menetes" })).status).toBe(500);
    });
    expect(await aspirasi()).toMatchObject({ status: "Selesai", feedback: "Keran diganti" });
  });
});

test("dua penilaian bersamaan, hanya satu yang berhasil", async () => {
  const hasil = await Promise.all([
    nilai({ beres: true }),
    nilai({ beres: false, alasan: "Menetes" }),
    nilai({ beres: true }),
    nilai({ beres: false, alasan: "Menetes" }),
  ]);
  expect(hasil.map(({ status }) => status).sort()).toEqual([200, 409, 409, 409]);
});

test("aspirasi yang belum Selesai tidak bisa dinilai", async () => {
  await nilai({ beres: false, alasan: "Menetes" });
  const { status, isi } = await nilai({ beres: true });
  expect(status).toBe(409);
  expect(isi.message).toContain("Status sekarang Menunggu");
});

test("input salah 400, bukan pemilik dan id tidak ada 404", async () => {
  for (const json of [{}, { beres: "ya" }, { beres: null }, { beres: 1 }]) {
    expect((await nilai(json)).status).toBe(400);
  }
  expect((await nilai({ beres: false, alasan: "x".repeat(501) })).status).toBe(400);
  expect((await nilai({ beres: false, alasan: 5 })).status).toBe(400);
  const milikOrang = await nilai({ beres: true }, budi);
  const tidakAda = await nilai({ beres: true }, budi, 99);
  expect(milikOrang.status).toBe(404);
  expect(milikOrang.isi).toEqual(tidakAda.isi);
  expect((await nilai({ beres: true }, ani, "abc")).status).toBe(404);
});

test("belum login 401, admin 403", async () => {
  expect((await panggil("POST", "/aspirasi/1/penilaian", { json: {} })).status).toBe(401);
  expect((await nilai({ beres: true }, admin)).status).toBe(403);
});
