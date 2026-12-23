const FORMAT_WIB = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" });

/**
 * Mengubah waktu menjadi tanggal kalender WIB.
 * Input: objek Date. Output: teks berformat YYYY-MM-DD.
 */
export function tanggalWib(waktu: Date): string {
  return FORMAT_WIB.format(waktu);
}
