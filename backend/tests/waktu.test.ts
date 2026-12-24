import { describe, expect, test } from "bun:test";
import {
  bulanTerakhir,
  rentangBulan,
  rentangHari,
  rentangMinggu,
  waktuWib,
} from "../src/lib/waktu";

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

test("bulan terakhir melewati pergantian tahun dan memakai WIB", () => {
  // 31 Januari 2027, 23.30 UTC sudah 1 Februari di WIB.
  expect(bulanTerakhir(new Date("2027-01-31T23:30:00Z"), 3)).toEqual([
    "2026-12",
    "2027-01",
    "2027-02",
  ]);
});

test("minggu berjalan dari Senin sampai Senin berikutnya", () => {
  const senin = "2026-12-13T17:00:00.000Z"; // Senin, 14 Desember 00.00 WIB
  for (const waktu of [senin, "2026-12-20T16:59:59Z"]) {
    const { mulai, akhir } = rentangMinggu(new Date(waktu));
    expect(mulai.toISOString()).toBe(senin);
    expect(akhir.toISOString()).toBe("2026-12-20T17:00:00.000Z");
  }
});

test("waktu WIB untuk Excel", () => {
  expect(waktuWib(new Date("2026-12-31T17:05:00Z"))).toBe("2027-01-01 00:05");
});
