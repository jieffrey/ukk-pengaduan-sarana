// Zona waktu ditulis langsung, supaya hasilnya sama di server dan di semua komputer.
const TANGGAL = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
const JAM = new Intl.DateTimeFormat("id-ID", { timeStyle: "short", timeZone: "Asia/Jakarta" });

/** Mengubah waktu ISO menjadi tanggal WIB, contoh "5 Des 2026". */
export function formatTanggal(iso: string): string {
  return TANGGAL.format(new Date(iso));
}

/** Mengubah waktu ISO menjadi tanggal dan jam WIB, contoh "5 Des 2026, 08.00 WIB". */
export function formatTanggalJam(iso: string): string {
  return `${formatTanggal(iso)}, ${JAM.format(new Date(iso))} WIB`;
}
