import { sql } from "../../db/client";
import { bentrok, inputSalah } from "../../lib/validasi";
import { kunciAspirasi } from "../aspirasi/aspirasi.repository";
import { aspirasiTidakDitemukan } from "../aspirasi/aspirasi.service";
import { tambahHistori } from "../umpan-balik/umpan-balik.repository";
import { bukaLagi, tandaiBeres } from "./penilaian.repository";

/**
 * Menyimpan penilaian pemilik atas aspirasi yang sudah Selesai, dalam satu transaksi.
 * Beres mengunci aspirasi selamanya. Masih rusak mengembalikannya ke Menunggu dan mencatat
 * alasannya di histori. Ini satu-satunya jalan status bergerak mundur.
 * Input: id_aspirasi, NIS yang login, beres atau tidak, dan alasan (wajib kalau tidak beres).
 * Output: kondisi terbaru. Gagal: 400, 404 kalau bukan pemiliknya, atau 409.
 */
export async function nilaiAspirasi(
  idAspirasi: number,
  nis: string,
  beres: boolean,
  alasan: string,
) {
  if (!beres && !alasan) {
    throw inputSalah("Alasan wajib diisi, supaya petugas tahu apa yang masih rusak");
  }

  return sql.begin(async (tx) => {
    const aspirasi = await kunciAspirasi(tx, idAspirasi);
    if (!aspirasi || aspirasi.nis !== nis) throw aspirasiTidakDitemukan();
    if (aspirasi.status !== "Selesai") {
      throw bentrok(`Status sekarang ${aspirasi.status}. Penilaian dibuka setelah Selesai`);
    }
    if (aspirasi.dinilai_beres_pada) throw bentrok("Aspirasi ini sudah kamu nilai beres");

    if (beres) return tandaiBeres(tx, idAspirasi);
    const kondisi = await bukaLagi(tx, idAspirasi);
    await tambahHistori(tx, idAspirasi, null, "Menunggu", alasan);
    return kondisi;
  });
}
