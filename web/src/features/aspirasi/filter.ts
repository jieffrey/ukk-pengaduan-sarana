const NAMA_FILTER = ["tanggal", "bulan", "nis", "id_kategori", "id_ruangan", "status"] as const;

export type NamaFilter = (typeof NAMA_FILTER)[number];
export type NilaiFilter = Partial<Record<NamaFilter, string>>;

/**
 * Mengambil filter yang terisi dari alamat halaman.
 * Input: searchParams. Output: filter tanpa nilai kosong. Isinya diperiksa oleh backend.
 */
export function bacaFilter(params: Record<string, string | string[] | undefined>): NilaiFilter {
  const filter: NilaiFilter = {};
  for (const nama of NAMA_FILTER) {
    const nilai = params[nama];
    const teks = Array.isArray(nilai) ? nilai[0] : nilai;
    if (teks) filter[nama] = teks;
  }
  return filter;
}

/**
 * Menyusun query string dari filter dan nomor halaman. Yang kosong dan halaman 1 tidak ditulis.
 * Input: filter dan nomor halaman. Output: teks seperti "status=Proses&halaman=2".
 */
export function susunQuery(filter: NilaiFilter, halaman = 1): string {
  const terisi = Object.entries(filter).filter(([, nilai]) => nilai);
  if (halaman > 1) terisi.push(["halaman", String(halaman)]);
  return new URLSearchParams(terisi).toString();
}
