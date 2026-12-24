import { HTTPException } from "hono/http-exception";
import { sql } from "../../db/client";
import { kunciAspirasi } from "../aspirasi/aspirasi.repository";
import { aspirasiTidakDitemukan, jelaskanDataTerhapus } from "../aspirasi/aspirasi.service";
import { hapusDukungan, hitungDukungan, simpanDukungan } from "./dukungan.repository";

/**
 * Mengatur ikut atau tidaknya seorang siswa mendukung aspirasi siswa lain, dalam satu transaksi.
 * Hasil akhirnya sama walaupun dikirim dua kali.
 * Input: id_aspirasi, NIS, dan true untuk ikut atau false untuk batal.
 * Output: jumlah dukungan terbaru. Gagal: 404, atau 409 kalau milik sendiri atau sudah Selesai.
 */
export async function aturDukungan(idAspirasi: number, nis: string, ikut: boolean) {
  try {
    return await sql.begin(async (tx) => {
      const aspirasi = await kunciAspirasi(tx, idAspirasi);
      if (!aspirasi) throw aspirasiTidakDitemukan();
      if (aspirasi.nis === nis) {
        throw new HTTPException(409, {
          message: "Ini aspirasi kamu sendiri. Saya juga hanya untuk aspirasi siswa lain",
        });
      }
      if (aspirasi.status === "Selesai") {
        throw new HTTPException(409, {
          message: "Aspirasi ini sudah Selesai. Kalau masih rusak, kirim laporan baru",
        });
      }

      if (ikut) await simpanDukungan(tx, idAspirasi, nis);
      else await hapusDukungan(tx, idAspirasi, nis);
      return {
        id_aspirasi: idAspirasi,
        jumlah_dukungan: await hitungDukungan(tx, idAspirasi),
        sudah_ikut: ikut,
      };
    });
  } catch (error) {
    throw jelaskanDataTerhapus(error);
  }
}
