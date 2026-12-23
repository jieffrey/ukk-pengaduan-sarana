import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import type { Status } from "../src/modules/aspirasi/aspirasi.repository";
import { susunDashboard } from "../src/modules/dashboard/dashboard.service";
import { cookieLogin, isiAkunTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const siswa = await cookieLogin("siswa", "0011");
const TENGAH_DESEMBER = new Date("2026-12-15T05:00:00Z");

async function isiAspirasi(dibuatPada: string, idKategori: number, status: Status) {
  await sql`
    WITH pelaporan AS (
      INSERT INTO input_aspirasi (nis, id_kategori, lokasi, ket, dibuat_pada)
      VALUES ('0011', ${idKategori}, ${dibuatPada}, 'Rusak', ${dibuatPada}::timestamptz)
      RETURNING id_pelaporan
    )
    INSERT INTO aspirasi (id_pelaporan, status) SELECT id_pelaporan, ${status} FROM pelaporan
  `;
}

beforeEach(async () => {
  await isiAkunTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC'), ('Lampu'), ('Pintu')`;
});

describe("GET /dashboard", () => {
  test("hanya untuk admin", async () => {
    expect((await panggil("GET", "/dashboard")).status).toBe(401);
    expect((await panggil("GET", "/dashboard", { cookie: siswa })).status).toBe(403);
    const { status, isi } = await panggil("GET", "/dashboard", { cookie: admin });
    expect(status).toBe(200);
    expect(isi.data.bulan).toMatch(/^\d{4}-\d{2}$/);
  });

  test("tanpa aspirasi, semua status dan kategori bernilai 0", async () => {
    const hasil = await susunDashboard(TENGAH_DESEMBER);
    expect(hasil.per_status.map((baris) => baris.jumlah)).toEqual([0, 0, 0]);
    expect(hasil.per_kategori.map((baris) => baris.jumlah)).toEqual([0, 0, 0]);
    expect(hasil.menunggu_terlama).toHaveLength(0);
  });

  test("menghitung per status dan per kategori, kategori terbanyak di atas", async () => {
    await isiAspirasi("2026-12-02T03:00:00Z", 2, "Menunggu");
    await isiAspirasi("2026-12-03T03:00:00Z", 2, "Selesai");
    await isiAspirasi("2026-12-04T03:00:00Z", 1, "Selesai");

    const hasil = await susunDashboard(TENGAH_DESEMBER);
    expect(hasil.per_status).toEqual([
      { status: "Menunggu", jumlah: 1 },
      { status: "Proses", jumlah: 0 },
      { status: "Selesai", jumlah: 2 },
    ]);
    expect(hasil.per_kategori.map((baris) => [baris.ket_kategori, baris.jumlah])).toEqual([
      ["Lampu", 2],
      ["AC", 1],
      ["Pintu", 0],
    ]);
  });

  test("batas bulan memakai WIB, bukan UTC", async () => {
    await isiAspirasi("2026-11-30T16:59:59Z", 1, "Proses"); // 30 November 23.59.59 WIB
    await isiAspirasi("2026-11-30T17:00:00Z", 1, "Proses"); // 1 Desember 00.00 WIB
    await isiAspirasi("2026-12-31T16:59:59Z", 1, "Proses"); // 31 Desember 23.59.59 WIB
    await isiAspirasi("2026-12-31T17:00:00Z", 1, "Proses"); // 1 Januari 00.00 WIB

    expect((await susunDashboard(TENGAH_DESEMBER)).per_status[1]?.jumlah).toBe(2);
    const januari = await susunDashboard(new Date("2026-12-31T17:00:00Z"));
    expect([januari.bulan, januari.per_status[1]?.jumlah]).toEqual(["2027-01", 1]);
  });

  test("Menunggu paling lama: lima teratas dari bulan apa pun", async () => {
    await isiAspirasi("2026-08-01T03:00:00Z", 1, "Selesai");
    for (const bulan of ["12", "09", "11", "10"]) {
      await isiAspirasi(`2026-${bulan}-05T03:00:00Z`, 1, "Menunggu");
    }
    await isiAspirasi("2026-12-06T03:00:00Z", 2, "Menunggu");
    await isiAspirasi("2026-12-07T03:00:00Z", 2, "Menunggu");

    const { menunggu_terlama } = await susunDashboard(TENGAH_DESEMBER);
    expect(menunggu_terlama.map((baris) => baris.lokasi.slice(0, 10))).toEqual([
      "2026-09-05",
      "2026-10-05",
      "2026-11-05",
      "2026-12-05",
      "2026-12-06",
    ]);
    expect(menunggu_terlama[0]).toMatchObject({ nama_siswa: "Ani", ket_kategori: "AC" });
  });
});
