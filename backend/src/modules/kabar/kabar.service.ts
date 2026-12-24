import { ambilKabar } from "./kabar.repository";

const BATAS_KABAR = 30;

/**
 * Menyusun kabar untuk seorang siswa.
 * Input: NIS. Output: 30 kabar terbaru, dan jumlah semua kabar yang belum dibaca.
 */
export async function susunKabar(nis: string) {
  const baris = await ambilKabar(nis, BATAS_KABAR);
  return {
    data: baris.map(({ jumlah_belum_dibaca, ...kabar }) => kabar),
    meta: { belum_dibaca: baris[0]?.jumlah_belum_dibaca ?? 0 },
  };
}
