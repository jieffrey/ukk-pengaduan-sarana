import type { Gedung, RuanganDenah } from "@/lib/tipe";

/** Id gedung, nomor lantai, dan id ruangan yang ditekan siswa. Kosong berarti belum memilih. */
export type Pilihan = { gedung?: number; lantai?: number; ruangan?: number };

/**
 * Menentukan gedung, lantai, dan ruangan yang tampil. Pilihan yang kosong atau sudah tidak ada
 * diganti pilihan awal: gedung pertama, lantai paling bawah, dan ruangan yang laporannya paling
 * lama menunggu.
 * Input: semua gedung dan pilihan siswa. Output: yang ditampilkan, atau null kalau belum ada gedung.
 */
export function pilihDenah(daftarGedung: Gedung[], pilihan: Pilihan) {
  const gedung = daftarGedung.find((g) => g.id_gedung === pilihan.gedung) ?? daftarGedung[0];
  if (!gedung) return null;

  const daftarLantai = [...new Set(gedung.ruangan.map((r) => r.lantai))].sort((a, b) => a - b);
  const lantai = daftarLantai.find((nomor) => nomor === pilihan.lantai) ?? daftarLantai[0] ?? 1;

  // Tempat terbuka seperti lapangan tetap terlihat dan bisa dipilih dari lantai lain.
  const terlihat = gedung.ruangan.filter((r) => r.nama && (r.lantai === lantai || r.datar));
  const bermasalah = terlihat
    .filter((r) => r.status && r.lantai === lantai)
    .sort((a, b) => (b.hari_terlama ?? 0) - (a.hari_terlama ?? 0));
  const ruangan: RuanganDenah | null =
    terlihat.find((r) => r.id_ruangan === pilihan.ruangan) ?? bermasalah[0] ?? terlihat[0] ?? null;
  return { gedung, daftarLantai, lantai, ruangan };
}
