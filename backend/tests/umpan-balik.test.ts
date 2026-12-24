import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import { simpanAspirasi } from "../src/modules/aspirasi/aspirasi.repository";
import { cookieLogin, denganHistoriGagal, isiAkunTes, isiRuanganTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const siswa = await cookieLogin("siswa", "0011");

beforeEach(async () => {
  await isiAkunTes();
  await isiRuanganTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC')`;
  await simpanAspirasi({ nis: "0011", idKategori: 1, idRuangan: 1, ket: "Rusak", foto: null });
});

const ubahStatus = (json: unknown, cookie: string | undefined = admin, id: number | string = 1) =>
  panggil("PATCH", `/aspirasi/${id}/status`, { cookie, json });
const tambahProgres = (
  json: unknown,
  cookie: string | undefined = admin,
  id: number | string = 1,
) => panggil("POST", `/aspirasi/${id}/progres`, { cookie, json });

const aspirasi = async () => (await sql`SELECT status, feedback, id_admin FROM aspirasi`)[0];
const histori = () =>
  sql`SELECT status, catatan, id_admin FROM histori_aspirasi ORDER BY id_histori`;

describe("ubah status", () => {
  test("memperbarui aspirasi dan menambah histori", async () => {
    const { status, isi } = await ubahStatus({ status: "Proses", feedback: " Teknisi besok " });
    expect(status).toBe(200);
    expect(isi.data).toEqual({
      id_aspirasi: 1,
      status: "Proses",
      feedback: "Teknisi besok",
      diperbarui_pada: expect.any(String),
    });
    expect(await aspirasi()).toEqual({ status: "Proses", feedback: "Teknisi besok", id_admin: 1 });
    expect([...(await histori())]).toEqual([
      { status: "Menunggu", catatan: null, id_admin: null },
      { status: "Proses", catatan: "Teknisi besok", id_admin: 1 },
    ]);
  });

  test("umpan balik wajib untuk Selesai, dan opsional untuk Proses", async () => {
    for (const json of [{ status: "Selesai" }, { status: "Selesai", feedback: "  " }]) {
      const { status, isi } = await ubahStatus(json);
      expect(status).toBe(400);
      expect(isi.message).toContain("Umpan balik wajib diisi");
    }
    expect((await ubahStatus({ status: "Proses" })).status).toBe(200);
    expect((await ubahStatus({ status: "Selesai", feedback: "Beres" })).status).toBe(200);
  });

  test("umpan balik lama tidak hilang kalau status diubah tanpa umpan balik baru", async () => {
    await sql`UPDATE aspirasi SET feedback = 'Catatan awal'`;
    const { isi } = await ubahStatus({ status: "Proses" });
    expect(isi.data.feedback).toBe("Catatan awal");
  });

  test("boleh langsung dari Menunggu ke Selesai", async () => {
    expect((await ubahStatus({ status: "Selesai", feedback: "Sudah" })).status).toBe(200);
  });

  test("status tidak bisa tetap, mundur, atau diubah setelah Selesai", async () => {
    await ubahStatus({ status: "Proses" });
    expect((await ubahStatus({ status: "Proses" })).status).toBe(409);
    expect((await ubahStatus({ status: "Menunggu" })).status).toBe(409);
    await ubahStatus({ status: "Selesai", feedback: "Beres" });
    const { status, isi } = await ubahStatus({ status: "Selesai", feedback: "Lagi" });
    expect(status).toBe(409);
    expect(isi.message).toContain("sudah Selesai");
    expect(await histori()).toHaveLength(3);
  });

  test("dua admin menyelesaikan bersamaan, hanya satu yang berhasil", async () => {
    const hasil = await Promise.all(
      ["A", "B", "C", "D"].map((feedback) => ubahStatus({ status: "Selesai", feedback })),
    );
    expect(hasil.map(({ status }) => status).sort()).toEqual([200, 409, 409, 409]);
    expect(await histori()).toHaveLength(2);
  });

  test("kalau histori gagal disimpan, status aspirasi tidak berubah", async () => {
    await denganHistoriGagal(async () => {
      expect((await ubahStatus({ status: "Selesai", feedback: "Beres" })).status).toBe(500);
      expect((await tambahProgres({ catatan: "x" })).status).toBe(500);
    });
    expect(await aspirasi()).toEqual({ status: "Menunggu", feedback: null, id_admin: null });
    expect(await histori()).toHaveLength(1);
  });

  test("input salah dibalas 400, id tidak ada dibalas 404", async () => {
    for (const json of [
      {},
      { status: "selesai" },
      { status: 1 },
      { status: "Proses", feedback: 5 },
    ]) {
      expect((await ubahStatus(json)).status).toBe(400);
    }
    expect((await ubahStatus({ status: "Proses", feedback: "x".repeat(1001) })).status).toBe(400);
    expect((await ubahStatus({ status: "Proses" }, admin, 99)).status).toBe(404);
    expect((await ubahStatus({ status: "Proses" }, admin, "abc")).status).toBe(404);
  });
});

describe("catatan progres", () => {
  test("menambah histori tanpa mengubah status dan umpan balik", async () => {
    await ubahStatus({ status: "Proses", feedback: "Teknisi besok" });
    const { status, isi } = await tambahProgres({ catatan: "Suku cadang datang" });
    expect(status).toBe(201);
    expect(isi.data).toEqual({
      id_histori: 3,
      status: "Proses",
      catatan: "Suku cadang datang",
      dibuat_pada: expect.any(String),
    });
    expect(await aspirasi()).toEqual({ status: "Proses", feedback: "Teknisi besok", id_admin: 1 });
  });

  test("ditolak setelah Selesai", async () => {
    await ubahStatus({ status: "Selesai", feedback: "Beres" });
    expect((await tambahProgres({ catatan: "Tambahan" })).status).toBe(409);
  });

  test("catatan kosong dibalas 400, id tidak ada dibalas 404", async () => {
    expect((await tambahProgres({ catatan: " " })).status).toBe(400);
    expect((await tambahProgres({})).status).toBe(400);
    expect((await tambahProgres({ catatan: "x" }, admin, 99)).status).toBe(404);
  });
});

test("belum login dibalas 401, siswa dibalas 403", async () => {
  expect((await panggil("PATCH", "/aspirasi/1/status", { json: {} })).status).toBe(401);
  expect((await panggil("POST", "/aspirasi/1/progres", { json: {} })).status).toBe(401);
  expect((await ubahStatus({ status: "Proses" }, siswa)).status).toBe(403);
  expect((await tambahProgres({ catatan: "x" }, siswa)).status).toBe(403);
});
