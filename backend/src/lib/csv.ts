type Sel = string | number | null;

function tulisSel(nilai: Sel): string {
  const teks = String(nilai ?? "");
  // Excel menjalankan isian yang diawali tanda ini sebagai rumus. Kutip satu membuatnya tetap teks.
  const aman = /^[=+\-@]/.test(teks) ? `'${teks}` : teks;
  return `"${aman.replaceAll('"', '""')}"`;
}

/**
 * Menyusun isi file CSV dengan pemisah koma.
 * Input: judul kolom dan isi tiap baris. Output: teks CSV yang diawali BOM, supaya Excel membacanya
 * sebagai UTF-8.
 */
export function susunCsv(kepala: string[], baris: Sel[][]): string {
  const semua = [kepala, ...baris].map((isi) => isi.map(tulisSel).join(","));
  return `\uFEFF${semua.join("\r\n")}\r\n`;
}
