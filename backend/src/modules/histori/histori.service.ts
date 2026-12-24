import type { Sesi } from "../../lib/token";
import { type Aspirasi, ambilAspirasi, hitungBerulang } from "../aspirasi/aspirasi.repository";
import { aspirasiTidakDitemukan, pastikanBolehLihat } from "../aspirasi/aspirasi.service";
import { ambilHistori } from "./histori.repository";

// Isinya bisa barang apa saja, jadi dua laporan di kategori ini belum tentu tentang hal yang sama.
const KATEGORI_LAINNYA = "Lainnya";

/** Menghitung sudah berapa kali barang ini dilaporkan. Nilainya 1 kalau tidak bisa dibandingkan. */
async function jumlahBerulang(aspirasi: Aspirasi): Promise<number> {
  const { id_aspirasi, id_ruangan, ket_kategori } = aspirasi;
  if (id_ruangan === null || ket_kategori === KATEGORI_LAINNYA) return 1;
  return hitungBerulang(id_aspirasi);
}

/**
 * Mengambil detail aspirasi beserta historinya, untuk pemilik atau admin.
 * Input: sesi dan id_aspirasi. Output: data aspirasi dengan daftar histori, dan jumlah_berulang
 * kalau yang meminta admin. Gagal: 404.
 */
export async function ambilDetail(sesi: Sesi, idAspirasi: number) {
  const aspirasi = await ambilAspirasi(idAspirasi);
  if (!aspirasi) throw aspirasiTidakDitemukan();
  pastikanBolehLihat(sesi, aspirasi.nis);
  const detail = { ...aspirasi, histori: await ambilHistori(idAspirasi) };
  if (sesi.role !== "admin") return detail;
  return { ...detail, jumlah_berulang: await jumlahBerulang(aspirasi) };
}
