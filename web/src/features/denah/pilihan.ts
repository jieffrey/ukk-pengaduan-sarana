import type { Gedung, RuanganDenah } from "@/lib/tipe";

export type ParamDenah = Record<string, string | string[] | undefined>;

/**
 * Menentukan gedung, lantai, dan ruangan yang tampil dari alamat halaman.
 * Isian yang kosong atau tidak cocok diganti pilihan awal: gedung pertama, lantai paling bawah, dan
 * ruangan yang laporannya paling lama menunggu.
 * Input: semua gedung dan searchParams. Output: pilihan, atau null kalau belum ada gedung.
 */
export function pilihDenah(daftarGedung: Gedung<RuanganDenah>[], params: ParamDenah) {
  const gedung = daftarGedung.find((g) => g.id_gedung === Number(params.gedung)) ?? daftarGedung[0];
  if (!gedung) return null;

  const daftarLantai = [...new Set(gedung.ruangan.map((r) => r.lantai))].sort((a, b) => a - b);
  const lantai = daftarLantai.find((nomor) => nomor === Number(params.lantai)) ?? daftarLantai[0];

  // Tempat terbuka seperti lapangan tetap terlihat dan bisa dipilih dari lantai lain.
  const terlihat = gedung.ruangan.filter((r) => r.nama && (r.lantai === lantai || r.datar));
  const bermasalah = terlihat
    .filter((r) => r.status && r.lantai === lantai)
    .sort((a, b) => (b.hari_terlama ?? 0) - (a.hari_terlama ?? 0));
  const ruangan =
    terlihat.find((r) => r.id_ruangan === Number(params.ruangan)) ??
    bermasalah[0] ??
    terlihat[0] ??
    null;
  return { gedung, daftarLantai, lantai: lantai ?? 1, ruangan };
}

/** Menyusun alamat denah. Input: halaman, id gedung, dan opsional lantai dan id ruangan. */
export function alamatDenah(halaman: string, gedung: number, lantai?: number, ruangan?: number) {
  const query = new URLSearchParams({ gedung: String(gedung) });
  if (lantai) query.set("lantai", String(lantai));
  if (ruangan) query.set("ruangan", String(ruangan));
  return `${halaman}?${query}`;
}
