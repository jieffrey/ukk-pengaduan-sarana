import { sql } from "../../db/client";
import { lokasiRuangan } from "../../db/lokasi";

/** Panel yang dilihat admin. Hash kuncinya sengaja tidak ada di sini. */
export type Perangkat = {
  id_perangkat: number;
  id_ruangan: number;
  nama_ruangan: string;
  lokasi: string;
  tersambung: boolean;
  terakhir_aktif: Date | null;
  kartu_asing: string | null;
  kartu_asing_pada: Date | null;
};

/** Panel yang sedang mengirim permintaan. */
export type Alat = { id_perangkat: number; id_ruangan: number; nama_ruangan: string };

/** Mengambil semua panel, urut sesuai letak ruangannya. Output: daftar panel. */
export async function ambilSemuaPerangkat() {
  // Kartu asing yang sudah didaftarkan ke siswa tidak ditampilkan lagi.
  return sql<Perangkat[]>`
    SELECT
      p.id_perangkat, p.id_ruangan, r.nama AS nama_ruangan, ${lokasiRuangan()} AS lokasi,
      COALESCE(p.terakhir_aktif > now() - interval '30 seconds', false) AS tersambung,
      p.terakhir_aktif,
      CASE WHEN s.nis IS NULL THEN p.kartu_asing END AS kartu_asing,
      CASE WHEN s.nis IS NULL THEN p.kartu_asing_pada END AS kartu_asing_pada
    FROM perangkat p
    JOIN ruangan r USING (id_ruangan)
    JOIN gedung g USING (id_gedung)
    LEFT JOIN siswa s ON s.uid_kartu = p.kartu_asing
    ORDER BY g.id_gedung, r.lantai, r.sisi, r.urutan
  `;
}

/**
 * Menyimpan panel baru.
 * Input: id ruangan dan hash kunci.
 * Output: id_perangkat, atau undefined kalau ruangannya tidak ada atau lorong.
 */
export async function simpanPerangkat(idRuangan: number, hashKunci: string) {
  const [baris] = await sql<{ id_perangkat: number }[]>`
    INSERT INTO perangkat (id_ruangan, kunci_hash)
    SELECT id_ruangan, ${hashKunci} FROM ruangan
    WHERE id_ruangan = ${idRuangan} AND nama IS NOT NULL
    RETURNING id_perangkat
  `;
  return baris?.id_perangkat;
}

/** Mengganti kunci panel. Input: id dan hash kunci baru. Output: true kalau panelnya ada. */
export async function perbaruiKunci(id: number, hashKunci: string): Promise<boolean> {
  const hasil =
    await sql`UPDATE perangkat SET kunci_hash = ${hashKunci} WHERE id_perangkat = ${id}`;
  return hasil.count > 0;
}

/** Menghapus panel. Input: id. Output: true kalau ada yang terhapus. */
export async function hapusBarisPerangkat(id: number): Promise<boolean> {
  const hasil = await sql`DELETE FROM perangkat WHERE id_perangkat = ${id}`;
  return hasil.count > 0;
}

/**
 * Mencari panel dari hash kuncinya, sekaligus mencatat bahwa panel itu baru saja aktif.
 * Input: hash kunci. Output: panel dan ruangannya, atau undefined kalau kuncinya tidak terdaftar.
 */
export async function catatAktif(hashKunci: string) {
  const [alat] = await sql<Alat[]>`
    UPDATE perangkat p SET terakhir_aktif = now()
    FROM ruangan r
    WHERE p.kunci_hash = ${hashKunci} AND r.id_ruangan = p.id_ruangan
    RETURNING p.id_perangkat, p.id_ruangan, r.nama AS nama_ruangan
  `;
  return alat;
}

/** Mencatat kartu yang belum terdaftar, menimpa yang sebelumnya. Input: id panel dan nomor kartu. */
export async function simpanKartuAsing(id: number, uid: string): Promise<void> {
  await sql`
    UPDATE perangkat SET kartu_asing = ${uid}, kartu_asing_pada = now() WHERE id_perangkat = ${id}
  `;
}
