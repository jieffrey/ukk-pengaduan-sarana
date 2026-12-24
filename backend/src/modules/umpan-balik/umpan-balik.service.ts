import { HTTPException } from "hono/http-exception";
import type { TransactionSql } from "postgres";
import { sql } from "../../db/client";
import { inputSalah } from "../../lib/validasi";
import { DAFTAR_STATUS, kunciAspirasi, type Status } from "../aspirasi/aspirasi.repository";
import { aspirasiTidakDitemukan } from "../aspirasi/aspirasi.service";
import { perbaruiAspirasi, tambahHistori } from "./umpan-balik.repository";

function bentrok(pesan: string): HTTPException {
  return new HTTPException(409, { message: pesan });
}

async function kunciYangBelumSelesai(tx: TransactionSql, idAspirasi: number): Promise<Status> {
  const aspirasi = await kunciAspirasi(tx, idAspirasi);
  if (!aspirasi) throw aspirasiTidakDitemukan();
  if (aspirasi.status === "Selesai") {
    throw bentrok("Aspirasi sudah Selesai, jadi tidak bisa diubah lagi");
  }
  return aspirasi.status;
}

/**
 * Mengubah status aspirasi dan mencatatnya di histori, dalam satu transaksi.
 * Input: id_aspirasi, id_admin, status baru, dan umpan balik (boleh kosong kecuali untuk Selesai).
 * Output: kondisi terbaru aspirasi. Gagal: 400, 404, atau 409 kalau status tidak bergerak maju.
 */
export async function ubahStatus(
  idAspirasi: number,
  idAdmin: number,
  statusBaru: Status,
  umpanBalik: string,
) {
  if (statusBaru === "Selesai" && !umpanBalik) {
    throw inputSalah("Umpan balik wajib diisi sebelum aspirasi diselesaikan");
  }
  const feedback = umpanBalik || null;

  return sql.begin(async (tx) => {
    const statusLama = await kunciYangBelumSelesai(tx, idAspirasi);
    if (DAFTAR_STATUS.indexOf(statusBaru) <= DAFTAR_STATUS.indexOf(statusLama)) {
      throw bentrok(`Status sekarang ${statusLama}, tidak bisa diubah ke ${statusBaru}`);
    }
    const kondisi = await perbaruiAspirasi(tx, idAspirasi, idAdmin, statusBaru, feedback);
    await tambahHistori(tx, idAspirasi, idAdmin, statusBaru, feedback);
    return kondisi;
  });
}

/**
 * Menambah catatan progres tanpa mengubah status dan umpan balik, dalam satu transaksi.
 * Input: id_aspirasi, id_admin, dan catatan. Output: baris histori baru. Gagal: 404 atau 409.
 */
export async function tambahProgres(idAspirasi: number, idAdmin: number, catatan: string) {
  return sql.begin(async (tx) => {
    const status = await kunciYangBelumSelesai(tx, idAspirasi);
    await perbaruiAspirasi(tx, idAspirasi, idAdmin, status, null);
    return tambahHistori(tx, idAspirasi, idAdmin, status, catatan);
  });
}
