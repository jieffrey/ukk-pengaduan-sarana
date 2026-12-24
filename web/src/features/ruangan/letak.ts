import type { Gedung, Ruangan, Sisi } from "@/lib/tipe";

export type Letak = { id_gedung: number; lantai: number; sisi: Sisi };
export type ParamRuangan = Record<string, string | string[] | undefined>;

export const NAMA_SISI: Record<Sisi, string> = {
  atas: "Sisi atas",
  kiri: "Sisi kiri",
  tengah: "Bagian tengah",
  kanan: "Sisi kanan",
  bawah: "Sisi bawah",
  luar: "Luar gedung",
};

const LANTAI_MAKS = 10;

/** Bagian tengah dan luar gedung hanya ada di lantai 1. */
export function adaDiLantai(sisi: Sisi, lantai: number): boolean {
  return lantai === 1 || (sisi !== "tengah" && sisi !== "luar");
}

/** Mengambil isi satu sisi sesuai urutannya. Input: gedung, lantai, dan sisi. Output: ruangan. */
export function isiSisi(gedung: Gedung, lantai: number, sisi: Sisi): Ruangan[] {
  return gedung.ruangan
    .filter((r) => r.lantai === lantai && r.sisi === sisi)
    .sort((a, b) => a.urutan - b.urutan);
}

/**
 * Menentukan gedung, lantai, sisi, dan ruangan yang sedang diatur dari alamat halaman.
 * Input: semua gedung dan searchParams. Output: pilihan, atau null kalau belum ada gedung.
 */
export function pilihLetak(daftarGedung: Gedung[], params: ParamRuangan) {
  const gedung = daftarGedung.find((g) => g.id_gedung === Number(params.gedung)) ?? daftarGedung[0];
  if (!gedung) return null;

  // Satu lantai di atas lantai tertinggi boleh dibuka, yaitu lantai baru yang masih kosong.
  const tertinggi = Math.max(0, ...gedung.ruangan.map((r) => r.lantai));
  const semuaLantai = Array.from({ length: Math.min(tertinggi + 1, LANTAI_MAKS) }, (_, i) => i + 1);
  const lantai = semuaLantai.find((nomor) => nomor === Number(params.lantai)) ?? 1;
  const daftarLantai = semuaLantai.filter((nomor) => nomor <= tertinggi || nomor === lantai);
  const lantaiBaru = semuaLantai.find((nomor) => !daftarLantai.includes(nomor)) ?? null;

  const diminta = Object.keys(NAMA_SISI).find((nama) => nama === params.sisi) as Sisi | undefined;
  const sisi = diminta && adaDiLantai(diminta, lantai) ? diminta : "bawah";
  const isi = isiSisi(gedung, lantai, sisi);
  // Bagian tengah hanya memuat satu tempat, jadi langsung dipilih kalau sudah ada isinya.
  const ruangan =
    isi.find((r) => r.id_ruangan === Number(params.ruangan)) ??
    (sisi === "tengah" ? isi[0] : undefined) ??
    null;
  return { gedung, lantai, daftarLantai, lantaiBaru, sisi, isi, ruangan };
}

/** Menyusun alamat halaman Ruangan. Input: letak dan, kalau ada, ruangan yang sedang diubah. */
export function alamatRuangan({ id_gedung, lantai, sisi }: Letak, idRuangan?: number): string {
  const query = new URLSearchParams({ gedung: String(id_gedung), lantai: String(lantai), sisi });
  if (idRuangan) query.set("ruangan", String(idRuangan));
  return `/admin/ruangan?${query}`;
}
