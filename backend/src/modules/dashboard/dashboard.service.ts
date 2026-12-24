import { bulanTerakhir, type Rentang, rentangBulan, rentangMinggu } from "../../lib/waktu";
import { ambilSemuaAspirasi, cariAspirasi, DAFTAR_STATUS } from "../aspirasi/aspirasi.repository";
import {
  ambilMenungguTerlama,
  ambilRuanganTersering,
  hitungMasukPerBulan,
  hitungPerKategori,
  hitungPerStatus,
  hitungSelesai,
  hitungSelesaiPerBulan,
  hitungYangAktif,
} from "./dashboard.repository";

const BATAS_DAFTAR = 5;

function rentangWajib(bulan: string): Rentang {
  const rentang = rentangBulan(bulan);
  if (!rentang) throw new Error(`Bulan tidak sah: ${bulan}`);
  return rentang;
}

/**
 * Menyusun ringkasan dan tren untuk dashboard admin.
 * Input: waktu sekarang, dan jumlah bulan untuk tren (termasuk bulan berjalan dalam WIB).
 * Output: keadaan sekarang, angka bulan ini, dan tren per bulan, per kategori, dan per ruangan.
 */
export async function susunDashboard(sekarang: Date, jumlahBulan: number) {
  const daftarBulan = bulanTerakhir(sekarang, jumlahBulan);
  const [awal = "", bulanIni = ""] = [daftarBulan[0], daftarBulan.at(-1)];
  const rentang = { mulai: rentangWajib(awal).mulai, akhir: rentangWajib(bulanIni).akhir };

  const [aktif, menungguTerlama, selesaiMingguIni, masuk, selesai, kategori, tersering, terbaru] =
    await Promise.all([
      hitungYangAktif(),
      ambilMenungguTerlama(sekarang),
      hitungSelesai(rentangMinggu(sekarang)),
      hitungMasukPerBulan(rentang),
      hitungSelesaiPerBulan(rentang),
      hitungPerKategori(rentang),
      ambilRuanganTersering(rentang, BATAS_DAFTAR),
      cariAspirasi({}, 1, BATAS_DAFTAR),
    ]);

  // GROUP BY tidak menghasilkan baris untuk bulan yang kosong, jadi diisi 0 di sini.
  const perBulan = daftarBulan.map((bulan) => ({
    bulan,
    masuk: masuk.find((baris) => baris.bulan === bulan)?.jumlah ?? 0,
    selesai: selesai.find((baris) => baris.bulan === bulan)?.jumlah ?? 0,
  }));
  const rataRata = (bulan: string | undefined) =>
    selesai.find((baris) => baris.bulan === bulan)?.rata_rata_hari ?? null;

  return {
    bulan: bulanIni,
    ...aktif,
    menunggu_terlama: menungguTerlama,
    selesai_minggu_ini: selesaiMingguIni,
    masuk_bulan_ini: perBulan.at(-1)?.masuk ?? 0,
    selesai_bulan_ini: perBulan.at(-1)?.selesai ?? 0,
    rata_rata_hari: { bulan_ini: rataRata(bulanIni), bulan_lalu: rataRata(daftarBulan.at(-2)) },
    per_bulan: perBulan,
    per_kategori: kategori,
    ruangan_tersering: tersering,
    terbaru: terbaru.baris,
  };
}

/**
 * Menyusun data laporan satu bulan untuk dicetak.
 * Input: bulan berformat YYYY-MM dan rentang waktunya.
 * Output: jumlah masuk dan selesai, rata-rata lama penyelesaian, rincian, dan daftar aspirasi.
 */
export async function susunLaporan(bulan: string, rentang: Rentang) {
  const [[masuk], [selesai], perStatus, perKategori, aspirasi] = await Promise.all([
    hitungMasukPerBulan(rentang),
    hitungSelesaiPerBulan(rentang),
    hitungPerStatus(rentang),
    hitungPerKategori(rentang),
    ambilSemuaAspirasi({ bulan: rentang }),
  ]);

  return {
    bulan,
    masuk: masuk?.jumlah ?? 0,
    selesai: selesai?.jumlah ?? 0,
    rata_rata_hari: selesai?.rata_rata_hari ?? null,
    per_status: DAFTAR_STATUS.map((status) => ({
      status,
      jumlah: perStatus.find((baris) => baris.status === status)?.jumlah ?? 0,
    })),
    per_kategori: perKategori,
    aspirasi,
  };
}
