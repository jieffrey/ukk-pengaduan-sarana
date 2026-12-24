import type { TransactionSql } from "postgres";
import type { Status } from "../aspirasi/aspirasi.repository";

export type HasilPenilaian = {
  id_aspirasi: number;
  status: Status;
  dinilai_beres_pada: Date | null;
};

/** Mengunci aspirasi sebagai beres. Input: transaksi dan id_aspirasi. Output: kondisi terbaru. */
export async function tandaiBeres(tx: TransactionSql, idAspirasi: number) {
  const [baris] = await tx<HasilPenilaian[]>`
    UPDATE aspirasi SET dinilai_beres_pada = now() WHERE id_aspirasi = ${idAspirasi}
    RETURNING id_aspirasi, status, dinilai_beres_pada
  `;
  return baris;
}

/**
 * Mengembalikan aspirasi ke Menunggu. Umpan balik lama dikosongkan karena perbaikannya belum
 * berhasil, dan tetap bisa dibaca di histori.
 * Input: transaksi dan id_aspirasi. Output: kondisi terbaru.
 */
export async function bukaLagi(tx: TransactionSql, idAspirasi: number) {
  const [baris] = await tx<HasilPenilaian[]>`
    UPDATE aspirasi SET status = 'Menunggu', feedback = NULL, diperbarui_pada = now()
    WHERE id_aspirasi = ${idAspirasi}
    RETURNING id_aspirasi, status, dinilai_beres_pada
  `;
  return baris;
}
