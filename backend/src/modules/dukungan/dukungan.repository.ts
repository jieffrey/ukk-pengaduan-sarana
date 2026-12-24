import type { TransactionSql } from "postgres";
import { sql } from "../../db/client";
import type { Status } from "../aspirasi/aspirasi.repository";

/** Aspirasi yang boleh dilihat siswa lain. Tidak ada satu pun isian tentang pelapornya. */
export type AspirasiSekitar = {
  id_aspirasi: number;
  id_ruangan: number | null;
  nama_ruangan: string | null;
  label_ruangan: string | null;
  lokasi: string;
  id_kategori: number;
  ket_kategori: string;
  ket: string;
  dibuat_pada: Date;
  status: Status;
  jumlah_dukungan: number;
  sudah_ikut: boolean;
};

/**
 * Mencari aspirasi siswa lain yang belum Selesai, dari yang paling banyak didukung.
 * Input: NIS yang sedang login, id ruangan (boleh kosong), nomor halaman, dan baris per halaman.
 * Output: baris di halaman itu dan jumlah seluruh baris yang cocok.
 */
export async function cariSekitar(
  nis: string,
  idRuangan: number | undefined,
  halaman: number,
  perHalaman: number,
) {
  // Kolomnya ditulis satu per satu, supaya kolom baru di tabel tidak otomatis ikut terkirim.
  const syarat = sql`
    WHERE a.status <> 'Selesai' AND i.nis <> ${nis}
    ${idRuangan ? sql`AND i.id_ruangan = ${idRuangan}` : sql``}
  `;
  const [baris, [jumlah]] = await Promise.all([
    sql<AspirasiSekitar[]>`
      SELECT
        a.id_aspirasi, i.id_ruangan, r.nama AS nama_ruangan, r.label AS label_ruangan, i.lokasi,
        i.id_kategori, k.ket_kategori, i.ket, i.dibuat_pada, a.status,
        count(d.nis)::int AS jumlah_dukungan,
        COALESCE(bool_or(d.nis = ${nis}), false) AS sudah_ikut
      FROM aspirasi a
      JOIN input_aspirasi i USING (id_pelaporan)
      JOIN kategori k USING (id_kategori)
      LEFT JOIN ruangan r USING (id_ruangan)
      LEFT JOIN dukungan d USING (id_aspirasi)
      ${syarat}
      GROUP BY a.id_aspirasi, i.id_pelaporan, k.id_kategori, r.id_ruangan
      ORDER BY jumlah_dukungan DESC, i.dibuat_pada DESC, a.id_aspirasi DESC
      LIMIT ${perHalaman} OFFSET ${(halaman - 1) * perHalaman}
    `,
    sql<{ total: number }[]>`
      SELECT count(*)::int AS total
      FROM aspirasi a JOIN input_aspirasi i USING (id_pelaporan)
      ${syarat}
    `,
  ]);
  return { baris, total: jumlah?.total ?? 0 };
}

/** Mencatat dukungan, kalau memang belum ada. Input: transaksi, id_aspirasi, dan NIS. */
export async function simpanDukungan(tx: TransactionSql, idAspirasi: number, nis: string) {
  await tx`
    INSERT INTO dukungan (id_aspirasi, nis) VALUES (${idAspirasi}, ${nis}) ON CONFLICT DO NOTHING
  `;
}

/** Menghapus dukungan, kalau memang ada. Input: transaksi, id_aspirasi, dan NIS. */
export async function hapusDukungan(tx: TransactionSql, idAspirasi: number, nis: string) {
  await tx`DELETE FROM dukungan WHERE id_aspirasi = ${idAspirasi} AND nis = ${nis}`;
}

/** Menghitung dukungan sebuah aspirasi. Input: transaksi dan id_aspirasi. Output: jumlah. */
export async function hitungDukungan(tx: TransactionSql, idAspirasi: number): Promise<number> {
  const [baris] = await tx<{ jumlah: number }[]>`
    SELECT count(*)::int AS jumlah FROM dukungan WHERE id_aspirasi = ${idAspirasi}
  `;
  return baris?.jumlah ?? 0;
}
