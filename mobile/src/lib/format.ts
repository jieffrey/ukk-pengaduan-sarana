/** Tulisan status di layar. Nilai di database tetap `Proses`. */
export const TULISAN_STATUS = {
  Menunggu: "Menunggu",
  Proses: "Diproses",
  Selesai: "Selesai",
} as const;

const BULAN = "Jan Feb Mar Apr Mei Jun Jul Agu Sep Okt Nov Des".split(" ");
const TUJUH_JAM = 7 * 60 * 60 * 1000;

/**
 * Menggeser waktu ke WIB supaya jamnya bisa dibaca dengan fungsi getUTC. Dihitung sendiri, karena
 * dukungan Intl untuk zona waktu berbeda-beda di tiap HP.
 */
function keWib(iso: string): Date {
  return new Date(Date.parse(iso) + TUJUH_JAM);
}

/** Mengubah waktu ISO menjadi tanggal WIB, contoh "5 Des 2026". */
export function formatTanggal(iso: string): string {
  const waktu = keWib(iso);
  return `${waktu.getUTCDate()} ${BULAN[waktu.getUTCMonth()]} ${waktu.getUTCFullYear()}`;
}

/** Mengubah waktu ISO menjadi tanggal dan jam WIB, contoh "5 Des 2026, 08.00 WIB". */
export function formatTanggalJam(iso: string): string {
  const waktu = keWib(iso);
  const duaAngka = (angka: number) => String(angka).padStart(2, "0");
  const jam = `${duaAngka(waktu.getUTCHours())}.${duaAngka(waktu.getUTCMinutes())}`;
  return `${formatTanggal(iso)}, ${jam} WIB`;
}

/** Mengambil huruf depan dua kata pertama, contoh "Adi Pratama" menjadi "AP". */
export function inisial(nama: string): string {
  return nama
    .split(/\s+/)
    .slice(0, 2)
    .map((kata) => kata.charAt(0).toUpperCase())
    .join("");
}
