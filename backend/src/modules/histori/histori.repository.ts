import { sql } from "../../db/client";
import type { Status } from "../aspirasi/aspirasi.repository";

export type Histori = {
  id_histori: number;
  status: Status;
  catatan: string | null;
  nama_admin: string | null;
  dibuat_pada: Date;
};

/**
 * Mengambil jejak perubahan sebuah aspirasi, dari yang paling lama.
 * Input: id_aspirasi. Output: daftar histori. `nama_admin` kosong untuk baris kiriman siswa.
 */
export async function ambilHistori(idAspirasi: number): Promise<Histori[]> {
  return sql<Histori[]>`
    SELECT h.id_histori, h.status, h.catatan, ad.nama AS nama_admin, h.dibuat_pada
    FROM histori_aspirasi h
    LEFT JOIN admin ad USING (id_admin)
    WHERE h.id_aspirasi = ${idAspirasi}
    ORDER BY h.dibuat_pada, h.id_histori
  `;
}
