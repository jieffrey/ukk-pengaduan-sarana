import type { Histori } from "@/lib/tipe";

/**
 * Mencari kabar terbaru dari admin, yaitu umpan balik atau catatan terakhirnya.
 * Input: histori dari yang paling lama. Output: teksnya, atau null kalau belum ada sejak laporan
 * dikirim atau dibuka lagi. Baris tanpa nama admin dibuat oleh siswa.
 */
export function catatanTerakhir(histori: Histori[]): string | null {
  const dariSiswa = histori.findLastIndex((baris) => !baris.nama_admin);
  return histori.slice(dariSiswa + 1).findLast((baris) => baris.catatan)?.catatan ?? null;
}
