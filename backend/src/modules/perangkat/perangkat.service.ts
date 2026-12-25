import { HTTPException } from "hono/http-exception";
import { DATA_DOBEL, errorDatabase } from "../../lib/error-database";
import { buatKunci, hitungHash } from "../../lib/kunci-alat";
import { bentrok, inputSalah } from "../../lib/validasi";
import { hapusBarisPerangkat, perbaruiKunci, simpanPerangkat } from "./perangkat.repository";

/** Kunci hanya ada di sini, di balasan saat dibuat. Sesudahnya yang tersisa hanya hash-nya. */
type KunciBaru = { id_perangkat: number; kunci: string };

function tidakDitemukan(): HTTPException {
  return new HTTPException(404, { message: "Panel tidak ditemukan" });
}

/**
 * Menambah panel di sebuah ruangan.
 * Input: id ruangan. Output: id_perangkat dan kuncinya.
 * Gagal: 400 kalau ruangannya tidak ada atau lorong, 409 kalau sudah punya panel.
 */
export async function tambahPerangkat(idRuangan: number): Promise<KunciBaru> {
  const kunci = buatKunci();
  let id: number | undefined;
  try {
    id = await simpanPerangkat(idRuangan, hitungHash(kunci));
  } catch (error) {
    if (!errorDatabase(error, DATA_DOBEL)) throw error;
    throw bentrok("Ruangan ini sudah punya panel");
  }
  if (!id) throw inputSalah("Ruangan tidak ditemukan. Pilih ruangan lain");
  return { id_perangkat: id, kunci };
}

/**
 * Mengganti kunci panel. Kunci yang lama langsung ditolak.
 * Input: id_perangkat. Output: id_perangkat dan kunci barunya. Gagal: 404.
 */
export async function gantiKunci(id: number): Promise<KunciBaru> {
  const kunci = buatKunci();
  if (!(await perbaruiKunci(id, hitungHash(kunci)))) throw tidakDitemukan();
  return { id_perangkat: id, kunci };
}

/** Menghapus panel. Laporan yang pernah dikirimnya tetap ada. Input: id_perangkat. Gagal: 404. */
export async function hapusPerangkat(id: number): Promise<void> {
  if (!(await hapusBarisPerangkat(id))) throw tidakDitemukan();
}
