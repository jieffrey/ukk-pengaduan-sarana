// Zona waktu ditulis langsung, supaya hasilnya sama di server dan di semua komputer.
const TANGGAL = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" });
const JAM = new Intl.DateTimeFormat("id-ID", { timeStyle: "short", timeZone: "Asia/Jakarta" });
const BULAN = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "Asia/Jakarta",
});

const BULAN_SINGKAT = new Intl.DateTimeFormat("id-ID", {
  month: "short",
  timeZone: "Asia/Jakarta",
});
const SATU_DESIMAL = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 1 });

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

/** Mengubah YYYY-MM menjadi nama bulan singkat, contoh "Des". */
export function formatBulanSingkat(bulan: string): string {
  return BULAN_SINGKAT.format(new Date(`${bulan}-01T00:00:00+07:00`));
}

/** Bulan berjalan menurut WIB, berformat YYYY-MM. */
export function bulanSekarang(): string {
  return HARI_WIB.format(new Date()).slice(0, 7);
}

/**
 * Menyusun daftar bulan dari bulan berjalan ke belakang.
 * Input: jumlah bulan. Output: daftar YYYY-MM, mulai dari yang terbaru.
 */
export function bulanKeBelakang(jumlah: number): string[] {
  const [tahun = 0, bulan = 0] = bulanSekarang().split("-").map(Number);
  return Array.from({ length: jumlah }, (_, i) =>
    new Date(Date.UTC(tahun, bulan - 1 - i)).toISOString().slice(0, 7),
  );
}

/** Menulis angka dengan koma dan paling banyak satu angka desimal, contoh "4,2". */
export function formatAngka(angka: number): string {
  return SATU_DESIMAL.format(angka);
}

/** Mengambil huruf depan dua kata pertama, contoh "Petugas Sarana" menjadi "PS". */
export function inisial(nama: string): string {
  return nama
    .split(/\s+/)
    .slice(0, 2)
    .map((kata) => kata.charAt(0).toUpperCase())
    .join("");
}
