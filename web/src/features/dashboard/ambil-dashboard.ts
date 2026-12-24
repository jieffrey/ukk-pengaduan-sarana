import "server-only";
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { ambil } from "@/lib/api-server";
import type { Dashboard } from "@/lib/tipe";

/**
 * Mengambil data dasbor. Semua kartu memanggilnya, tapi backend hanya dihubungi sekali per halaman.
 * Input: jumlah bulan untuk tren. Output: data, atau null kalau backend sedang bermasalah.
 */
export const ambilDashboard = cache(async (rentang: number): Promise<Dashboard | null> => {
  try {
    const { data } = await ambil<{ data: Dashboard }>(`/dashboard?bulan_terakhir=${rentang}`);
    return data;
  } catch (error) {
    // redirect() ke halaman login juga berupa error, jadi harus diteruskan.
    unstable_rethrow(error);
    return null;
  }
});
