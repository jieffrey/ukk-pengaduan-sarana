import type { RuanganDenah, Sisi } from "@/features/denah/denah";

// Data contoh yang tetap, diambil dari susunan Gedung 1. Landing terbuka untuk umum, jadi tidak
// memakai data dari backend. Nomor id di sini tidak ada hubungannya dengan id di database.

/** Ruangan yang diceritakan di landing. */
export const RUANG_22 = 22;

export const LANTAI_CONTOH = 3;

function susun(lantai: number, sisi: Sisi, idPertama: number, nama: string[]): RuanganDenah[] {
  return nama.map((label, urutan) => {
    const nomor = Number(label);
    return {
      id_ruangan: nomor || idPertama + urutan,
      lantai,
      sisi,
      urutan,
      nama: nomor ? `Ruang ${label}` : label,
      label,
      datar: label === "Lapangan",
    };
  });
}

/**
 * Ruangan lantai 3 beserta bagian gedung yang ikut terlihat dari sana. Ruangan di lantai lain tidak
 * tampil, tapi dipakai `gambarDenah` untuk menentukan ukuran gedung dan atap di sisi kiri dan kanan.
 */
export const RUANGAN_CONTOH: RuanganDenah[] = [
  ...susun(3, "atas", 100, ["20", "21", "22", "23", "Lab RPL"]),
  ...susun(3, "bawah", 200, ["11", "12", "13", "14"]),
  ...susun(4, "kanan", 300, ["24", "25", "26", "27"]),
  ...susun(2, "kiri", 400, ["Gudang"]),
  ...susun(1, "tengah", 500, ["Lapangan"]),
  ...susun(1, "luar", 600, ["Musholla"]),
];
