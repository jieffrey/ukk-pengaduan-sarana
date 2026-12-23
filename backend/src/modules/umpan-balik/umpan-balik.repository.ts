import type { TransactionSql } from "postgres";
import type { Status } from "../aspirasi/aspirasi.repository";

export type KondisiAspirasi = {
  id_aspirasi: number;
  status: Status;
  feedback: string | null;
  diperbarui_pada: Date;
};

export type HistoriBaru = {
  id_histori: number;
  status: Status;
  catatan: string | null;
  dibuat_pada: Date;
};

/**
 * Membaca status aspirasi sekaligus mengunci barisnya sampai transaksi selesai, supaya admin lain
 * yang mengubah aspirasi yang sama harus menunggu.
 * Input: transaksi dan id_aspirasi. Output: status, atau undefined kalau tidak ada.
 */
export async function kunciStatus(tx: TransactionSql, idAspirasi: number) {
  const [baris] = await tx<{ status: Status }[]>`
    SELECT status FROM aspirasi WHERE id_aspirasi = ${idAspirasi} FOR UPDATE
  `;
  return baris?.status;
}

/**
 * Menyimpan kondisi terbaru aspirasi.
 * Input: transaksi, id_aspirasi, id_admin, status, dan umpan balik (null berarti tidak diubah).
 * Output: kondisi setelah disimpan.
 */
export async function perbaruiAspirasi(
  tx: TransactionSql,
  idAspirasi: number,
  idAdmin: number,
  status: Status,
  feedback: string | null,
) {
  const [baris] = await tx<KondisiAspirasi[]>`
    UPDATE aspirasi
    SET status = ${status}, id_admin = ${idAdmin}, feedback = COALESCE(${feedback}, feedback),
        diperbarui_pada = now()
    WHERE id_aspirasi = ${idAspirasi}
    RETURNING id_aspirasi, status, feedback, diperbarui_pada
  `;
  return baris;
}

/**
 * Menambah satu baris jejak perubahan.
 * Input: transaksi, id_aspirasi, id_admin, status saat itu, dan catatan. Output: baris histori.
 */
export async function tambahHistori(
  tx: TransactionSql,
  idAspirasi: number,
  idAdmin: number,
  status: Status,
  catatan: string | null,
) {
  const [baris] = await tx<HistoriBaru[]>`
    INSERT INTO histori_aspirasi (id_aspirasi, id_admin, status, catatan)
    VALUES (${idAspirasi}, ${idAdmin}, ${status}, ${catatan})
    RETURNING id_histori, status, catatan, dibuat_pada
  `;
  return baris;
}
