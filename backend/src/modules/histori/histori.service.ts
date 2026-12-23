import type { Sesi } from "../../lib/token";
import { ambilAspirasi } from "../aspirasi/aspirasi.repository";
import { aspirasiTidakDitemukan, pastikanBolehLihat } from "../aspirasi/aspirasi.service";
import { ambilHistori } from "./histori.repository";

/**
 * Mengambil detail aspirasi beserta historinya, untuk pemilik atau admin.
 * Input: sesi dan id_aspirasi. Output: data aspirasi dengan daftar histori. Gagal: 404.
 */
export async function ambilDetail(sesi: Sesi, idAspirasi: number) {
  const aspirasi = await ambilAspirasi(idAspirasi);
  if (!aspirasi) throw aspirasiTidakDitemukan();
  pastikanBolehLihat(sesi, aspirasi.nis);
  return { ...aspirasi, histori: await ambilHistori(idAspirasi) };
}
