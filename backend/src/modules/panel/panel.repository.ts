import { sql } from "../../db/client";
import type { Status } from "../aspirasi/aspirasi.repository";

/** Laporan yang belum Selesai. `nis_ikut` hanya untuk diperiksa server, tidak dikirim ke alat. */
export type LaporanAktif = {
  id_aspirasi: number;
  ket_kategori: string;
  status: Status;
  /** NIS pelapor dan semua siswa yang ikut. */
  nis_ikut: string[];
};

/**
 * Mengambil laporan yang belum Selesai di satu ruangan: yang Proses dulu, lalu yang paling lama.
 * Input: id ruangan. Output: daftar laporan semua kategori.
 */
export async function ambilLaporanAktif(idRuangan: number) {
  return sql<LaporanAktif[]>`
    SELECT
      a.id_aspirasi, k.ket_kategori, a.status,
      i.nis || ARRAY(SELECT d.nis FROM dukungan d WHERE d.id_aspirasi = a.id_aspirasi) AS nis_ikut
    FROM aspirasi a
    JOIN input_aspirasi i USING (id_pelaporan)
    JOIN kategori k USING (id_kategori)
    WHERE i.id_ruangan = ${idRuangan} AND a.status <> 'Selesai'
    ORDER BY (a.status = 'Proses') DESC, i.dibuat_pada, a.id_aspirasi
  `;
}

/** Mencari pemilik kartu. Input: nomor kartu yang sudah rapi. Output: siswa, atau undefined. */
export async function cariPemilikKartu(uid: string) {
  const [siswa] = await sql<{ nis: string; nama: string }[]>`
    SELECT nis, nama FROM siswa WHERE uid_kartu = ${uid}
  `;
  return siswa;
}
