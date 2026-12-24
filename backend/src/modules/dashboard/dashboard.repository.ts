import { sql } from "../../db/client";
import type { Rentang } from "../../lib/waktu";
import type { Status } from "../aspirasi/aspirasi.repository";

/** Menghitung aspirasi yang belum Selesai, semua bulan. Output: jumlah Menunggu dan Proses. */
export async function hitungYangAktif() {
  const [jumlah] = await sql<{ menunggu: number; proses: number }[]>`
    SELECT
      (count(*) FILTER (WHERE status = 'Menunggu'))::int AS menunggu,
      (count(*) FILTER (WHERE status = 'Proses'))::int AS proses
    FROM aspirasi
  `;
  return { menunggu: jumlah?.menunggu ?? 0, proses: jumlah?.proses ?? 0 };
}

/**
 * Mengambil aspirasi yang paling lama Menunggu.
 * Input: waktu sekarang. Output: id, ruangan, lokasi, dan umurnya dalam hari, atau null kalau tidak
 * ada yang Menunggu.
 */
export async function ambilMenungguTerlama(sekarang: Date) {
  const [terlama] = await sql<
    { id_aspirasi: number; nama_ruangan: string | null; lokasi: string; hari: number }[]
  >`
    SELECT
      a.id_aspirasi, r.nama AS nama_ruangan, i.lokasi,
      (${sekarang}::timestamptz AT TIME ZONE 'Asia/Jakarta')::date
        - (i.dibuat_pada AT TIME ZONE 'Asia/Jakarta')::date AS hari
    FROM aspirasi a
    JOIN input_aspirasi i USING (id_pelaporan)
    LEFT JOIN ruangan r USING (id_ruangan)
    WHERE a.status = 'Menunggu'
    ORDER BY i.dibuat_pada, i.id_pelaporan
    LIMIT 1
  `;
  return terlama ?? null;
}

/** Menghitung aspirasi yang masuk. Input: rentang. Output: bulan WIB yang ada isinya saja. */
export async function hitungMasukPerBulan(rentang: Rentang) {
  return sql<{ bulan: string; jumlah: number }[]>`
    SELECT to_char(dibuat_pada AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM') AS bulan, count(*)::int AS jumlah
    FROM input_aspirasi
    WHERE dibuat_pada >= ${rentang.mulai} AND dibuat_pada < ${rentang.akhir}
    GROUP BY bulan
  `;
}

// Aspirasi yang sekarang Selesai, beserta waktu terakhir kali diselesaikan. Yang dibuka lagi karena
// masih rusak statusnya bukan Selesai, jadi tidak ikut dihitung.
function yangSelesai(rentang: Rentang) {
  return sql`
    SELECT i.dibuat_pada, max(h.dibuat_pada) AS selesai_pada
    FROM aspirasi a
    JOIN input_aspirasi i USING (id_pelaporan)
    JOIN histori_aspirasi h ON h.id_aspirasi = a.id_aspirasi AND h.status = 'Selesai'
    WHERE a.status = 'Selesai'
    GROUP BY a.id_aspirasi, i.id_pelaporan
    HAVING max(h.dibuat_pada) >= ${rentang.mulai} AND max(h.dibuat_pada) < ${rentang.akhir}
  `;
}

/** Menghitung aspirasi yang diselesaikan. Input: rentang. Output: jumlah. */
export async function hitungSelesai(rentang: Rentang): Promise<number> {
  const [baris] = await sql<{ jumlah: number }[]>`
    SELECT count(*)::int AS jumlah FROM (${yangSelesai(rentang)}) selesai
  `;
  return baris?.jumlah ?? 0;
}

/**
 * Menghitung aspirasi yang diselesaikan dan rata-rata lamanya, dari dikirim sampai diselesaikan.
 * Input: rentang. Output: bulan WIB yang ada isinya saja. Lamanya dalam hari, satu angka desimal.
 */
export async function hitungSelesaiPerBulan(rentang: Rentang) {
  return sql<{ bulan: string; jumlah: number; rata_rata_hari: number }[]>`
    SELECT
      to_char(selesai_pada AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM') AS bulan,
      count(*)::int AS jumlah,
      round(avg(extract(epoch FROM selesai_pada - dibuat_pada)) / 86400, 1)::float AS rata_rata_hari
    FROM (${yangSelesai(rentang)}) selesai
    GROUP BY bulan
  `;
}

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

/**
 * Mengambil ruangan yang paling sering dilaporkan.
 * Input: rentang waktu kirim dan jumlah baris. Output: ruangan dan jumlah laporannya.
 */
export async function ambilRuanganTersering(rentang: Rentang, batas: number) {
  return sql<{ id_ruangan: number; nama: string; jumlah: number }[]>`
    SELECT r.id_ruangan, r.nama, count(*)::int AS jumlah
    FROM input_aspirasi i
    JOIN ruangan r USING (id_ruangan)
    WHERE i.dibuat_pada >= ${rentang.mulai} AND i.dibuat_pada < ${rentang.akhir}
    GROUP BY r.id_ruangan
    ORDER BY jumlah DESC, r.id_ruangan
    LIMIT ${batas}
  `;
}
