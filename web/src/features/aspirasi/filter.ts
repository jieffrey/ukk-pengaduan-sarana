const NAMA_FILTER = ["tanggal", "bulan", "nis", "id_kategori", "status"] as const;

export type NilaiFilter = Partial<Record<(typeof NAMA_FILTER)[number], string>>;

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
 * Menyusun query string dari filter dan nomor halaman.
 * Input: filter dan nomor halaman. Output: teks seperti "status=Proses&halaman=2".
 */
export function susunQuery(filter: NilaiFilter, halaman: number): string {
  return new URLSearchParams({ ...filter, halaman: String(halaman) }).toString();
}
