import { rentangBulan, tanggalWib } from "../../lib/waktu";
import { DAFTAR_STATUS } from "../aspirasi/aspirasi.repository";
import { ambilMenungguTerlama, hitungPerKategori, hitungPerStatus } from "./dashboard.repository";

const BATAS_MENUNGGU = 5;

/**
 * Menyusun ringkasan untuk dashboard admin.
 * Input: waktu sekarang, untuk menentukan bulan berjalan dalam WIB.
 * Output: jumlah per status dan per kategori bulan itu, dan aspirasi Menunggu paling lama.
 */
export async function susunDashboard(sekarang: Date) {
  const bulan = tanggalWib(sekarang).slice(0, 7);
  const rentang = rentangBulan(bulan);
  if (!rentang) throw new Error(`Bulan tidak sah: ${bulan}`);

  const [perStatus, perKategori, menungguTerlama] = await Promise.all([
    hitungPerStatus(rentang),
    hitungPerKategori(rentang),
    ambilMenungguTerlama(BATAS_MENUNGGU),
  ]);

  return {
    bulan,
    // GROUP BY tidak menghasilkan baris untuk status yang kosong, jadi diisi 0 di sini.
    per_status: DAFTAR_STATUS.map((status) => ({
      status,
      jumlah: perStatus.find((baris) => baris.status === status)?.jumlah ?? 0,
    })),
    per_kategori: perKategori,
    menunggu_terlama: menungguTerlama,
  };
}
