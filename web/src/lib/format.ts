// Zona waktu ditulis langsung, supaya hasilnya sama di server dan di semua komputer.
const TANGGAL = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
const JAM = new Intl.DateTimeFormat("id-ID", { timeStyle: "short", timeZone: "Asia/Jakarta" });
const BULAN = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const HARI_WIB = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" });

/**
 * Menghitung umur sebuah waktu dalam hari kalender WIB, contoh "hari ini" atau "5 hari lalu".
 * Input: waktu ISO. Output: teks.
 */
export function hariLalu(iso: string): string {
  const awalHari = (waktu: Date) => Date.parse(HARI_WIB.format(waktu));
  const selisih = Math.round((awalHari(new Date()) - awalHari(new Date(iso))) / 86_400_000);
  return selisih <= 0 ? "hari ini" : `${selisih} hari lalu`;
}

/** Tulisan status di layar. Nilai di database tetap `Proses`. */
export const TULISAN_STATUS = {
  Menunggu: "Menunggu",
  Proses: "Diproses",
  Selesai: "Selesai",
} as const;

/** Mengubah waktu ISO menjadi tanggal WIB, contoh "5 Des 2026". */
export function formatTanggal(iso: string): string {
  return TANGGAL.format(new Date(iso));
}

/** Mengubah waktu ISO menjadi tanggal dan jam WIB, contoh "5 Des 2026, 08.00 WIB". */
export function formatTanggalJam(iso: string): string {
  return `${formatTanggal(iso)}, ${JAM.format(new Date(iso))} WIB`;
}

/** Mengubah YYYY-MM menjadi nama bulan, contoh "Desember 2026". */
export function formatBulan(bulan: string): string {
  return BULAN.format(new Date(`${bulan}-01T00:00:00+07:00`));
}

/** Mengambil huruf depan dua kata pertama, contoh "Petugas Sarana" menjadi "PS". */
export function inisial(nama: string): string {
  return nama
    .split(/\s+/)
    .slice(0, 2)
    .map((kata) => kata.charAt(0).toUpperCase())
    .join("");
}
