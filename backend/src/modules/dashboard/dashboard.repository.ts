import { sql } from "../../db/client";
import type { Rentang } from "../../lib/waktu";
import type { Status } from "../aspirasi/aspirasi.repository";

/** Menghitung aspirasi per status. Input: rentang waktu kirim. Output: status yang ada isinya saja. */
export async function hitungPerStatus(rentang: Rentang) {
  return sql<{ status: Status; jumlah: number }[]>`
    SELECT a.status, count(*)::int AS jumlah
    FROM input_aspirasi i
    JOIN aspirasi a USING (id_pelaporan)
    WHERE i.dibuat_pada >= ${rentang.mulai} AND i.dibuat_pada < ${rentang.akhir}
    GROUP BY a.status
  `;
}

/**
 * Menghitung aspirasi per kategori, dari yang terbanyak.
 * Input: rentang waktu kirim. Output: semua kategori, termasuk yang jumlahnya 0.
 */
export async function hitungPerKategori(rentang: Rentang) {
  // Syarat waktu ada di ON, bukan WHERE, supaya kategori tanpa aspirasi tidak ikut hilang.
  return sql<{ id_kategori: number; ket_kategori: string; jumlah: number }[]>`
    SELECT k.id_kategori, k.ket_kategori, count(i.id_pelaporan)::int AS jumlah
    FROM kategori k
    LEFT JOIN input_aspirasi i
      ON i.id_kategori = k.id_kategori
      AND i.dibuat_pada >= ${rentang.mulai} AND i.dibuat_pada < ${rentang.akhir}
    GROUP BY k.id_kategori
    ORDER BY jumlah DESC, k.id_kategori
  `;
}

/** Mengambil aspirasi Menunggu yang paling lama. Input: jumlah baris paling banyak. */
export async function ambilMenungguTerlama(batas: number) {
  return sql<
    {
      id_aspirasi: number;
      lokasi: string;
      ket_kategori: string;
      nama_siswa: string;
      dibuat_pada: Date;
    }[]
  >`
    SELECT a.id_aspirasi, i.lokasi, k.ket_kategori, s.nama AS nama_siswa, i.dibuat_pada
    FROM aspirasi a
    JOIN input_aspirasi i USING (id_pelaporan)
    JOIN kategori k USING (id_kategori)
    JOIN siswa s USING (nis)
    WHERE a.status = 'Menunggu'
    ORDER BY i.dibuat_pada, i.id_pelaporan
    LIMIT ${batas}
  `;
}
