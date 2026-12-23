import { describe, expect, test } from "bun:test";
import { rentangBulan, rentangHari } from "../src/lib/waktu";

const iso = (rentang: ReturnType<typeof rentangHari>) =>
  rentang && [rentang.mulai.toISOString(), rentang.akhir.toISOString()];

describe("rentang waktu WIB", () => {
  test("satu hari dimulai pukul 00.00 WIB, yaitu 17.00 UTC hari sebelumnya", () => {
    expect(iso(rentangHari("2026-12-05"))).toEqual([
      "2026-12-04T17:00:00.000Z",
      "2026-12-05T17:00:00.000Z",
    ]);
  });

  test("bulan Desember berakhir di awal Januari tahun berikutnya", () => {
    expect(iso(rentangBulan("2026-12"))).toEqual([
      "2026-11-30T17:00:00.000Z",
      "2026-12-31T17:00:00.000Z",
    ]);
  });

  test("tahun kabisat dikenali", () => {
    expect(rentangHari("2028-02-29")).not.toBeNull();
    expect(rentangHari("2026-02-29")).toBeNull();
  });

  test("tanggal dan bulan yang tidak sah menghasilkan null", () => {
    for (const teks of ["", "2026-13-01", "2026-04-31", "2026-1-1", "05-12-2026", "0000-00-00"]) {
      expect(rentangHari(teks)).toBeNull();
    }
    for (const teks of ["", "2026-00", "2026-13", "2026", "2026-12-01"]) {
      expect(rentangBulan(teks)).toBeNull();
    }
  });
});
