import { ambil } from "@/lib/api-server";
import type { Aspirasi, AspirasiSekitar, DaftarAspirasi } from "@/lib/tipe";

export type LaporanAktif = { milikSaya: Aspirasi[]; milikSiswaLain: AspirasiSekitar[] };

/**
 * Mengambil laporan yang belum Selesai di satu ruangan, untuk siswa yang login.
 * Input: id ruangan. Output: laporan milik sendiri dan milik siswa lain, dari yang paling banyak
 * didukung.
 */
export async function ambilLaporanAktif(idRuangan: number): Promise<LaporanAktif> {
  const [saya, sekitar] = await Promise.all([
    ambil<DaftarAspirasi>("/aspirasi/saya?per_halaman=100"),
    ambil<{ data: AspirasiSekitar[] }>(`/aspirasi/sekitar?id_ruangan=${idRuangan}&per_halaman=100`),
  ]);
  return {
    milikSaya: saya.data.filter((a) => a.id_ruangan === idRuangan && a.status !== "Selesai"),
    milikSiswaLain: sekitar.data,
  };
}
