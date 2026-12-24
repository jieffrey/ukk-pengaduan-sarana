import { sql } from "../../db/client";
import type { Status } from "../aspirasi/aspirasi.repository";

export type Kabar = {
  id_histori: number;
  id_aspirasi: number;
  milik_sendiri: boolean;
  ket_kategori: string;
  nama_ruangan: string | null;
  label_ruangan: string | null;
  lokasi: string;
  status: Status;
  /** false untuk catatan progres, yang tidak mengubah status. */
  status_berubah: boolean;
  /** Selalu kosong untuk aspirasi yang didukung. */
  catatan: string | null;
  dibuat_pada: Date;
  belum_dibaca: boolean;
};

/**
 * Mengambil kabar terbaru dari histori yang dibuat admin. Aspirasi sendiri mendapat semuanya.
 * Aspirasi yang didukung hanya mendapat perubahan status sejak siswa itu ikut, tanpa catatannya.
 * Input: NIS dan jumlah baris. Output: daftar kabar. `jumlah_belum_dibaca` di tiap baris menghitung
 * semua kabar, termasuk yang tidak ikut terambil.
 */
export async function ambilKabar(nis: string, batas: number) {
  // lag() membaca status di baris histori sebelumnya, untuk tahu apakah statusnya berubah.
  return sql<(Kabar & { jumlah_belum_dibaca: number })[]>`
    WITH diikuti AS (
      SELECT a.id_aspirasi, true AS milik_sendiri, i.dibuat_pada AS sejak
      FROM aspirasi a JOIN input_aspirasi i USING (id_pelaporan)
      WHERE i.nis = ${nis}
      UNION ALL
      SELECT id_aspirasi, false, dibuat_pada FROM dukungan WHERE nis = ${nis}
    ),
    jejak AS (
      SELECT
        h.*, d.milik_sendiri, d.sejak,
        h.status IS DISTINCT FROM lag(h.status)
          OVER (PARTITION BY h.id_aspirasi ORDER BY h.dibuat_pada, h.id_histori) AS status_berubah
      FROM histori_aspirasi h JOIN diikuti d USING (id_aspirasi)
    )
    SELECT
      j.id_histori, j.id_aspirasi, j.milik_sendiri, k.ket_kategori,
      r.nama AS nama_ruangan, r.label AS label_ruangan, i.lokasi,
      j.status, j.status_berubah,
      CASE WHEN j.milik_sendiri THEN j.catatan END AS catatan,
      j.dibuat_pada, j.dibuat_pada > s.kabar_dibaca_pada AS belum_dibaca,
      (count(*) FILTER (WHERE j.dibuat_pada > s.kabar_dibaca_pada) OVER ())::int
        AS jumlah_belum_dibaca
    FROM jejak j
    JOIN siswa s ON s.nis = ${nis}
    JOIN aspirasi a ON a.id_aspirasi = j.id_aspirasi
    JOIN input_aspirasi i USING (id_pelaporan)
    JOIN kategori k USING (id_kategori)
    LEFT JOIN ruangan r USING (id_ruangan)
    WHERE j.id_admin IS NOT NULL
      AND (j.milik_sendiri OR (j.status_berubah AND j.dibuat_pada > j.sejak))
    ORDER BY j.dibuat_pada DESC, j.id_histori DESC
    LIMIT ${batas}
  `;
}

/** Menandai semua kabar sampai saat ini sudah dibaca. Input: NIS. */
export async function tandaiDibaca(nis: string): Promise<void> {
  await sql`UPDATE siswa SET kabar_dibaca_pada = now() WHERE nis = ${nis}`;
}
