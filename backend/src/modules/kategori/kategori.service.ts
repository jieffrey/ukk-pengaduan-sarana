import { HTTPException } from "hono/http-exception";
import { DATA_DOBEL, errorDatabase, MASIH_DIPAKAI } from "../../lib/error-database";
import {
  hapusBarisKategori,
  type Kategori,
  perbaruiKategori,
  simpanKategori,
} from "./kategori.repository";

function tidakDitemukan(): HTTPException {
  return new HTTPException(404, { message: "Kategori tidak ditemukan" });
}

function jelaskanDobel(error: unknown, nama: string): unknown {
  if (!errorDatabase(error, DATA_DOBEL)) return error;
  return new HTTPException(409, { message: `Kategori "${nama}" sudah ada` });
}

/**
 * Menambah kategori.
 * Input: nama. Output: kategori baru. Gagal: 409 kalau namanya sudah ada.
 */
export async function tambahKategori(nama: string): Promise<Kategori | undefined> {
  try {
    return await simpanKategori(nama);
  } catch (error) {
    throw jelaskanDobel(error, nama);
  }
}

/**
 * Mengubah nama kategori.
 * Input: id dan nama baru. Output: kategori. Gagal: 404 atau 409.
 */
export async function ubahKategori(id: number, nama: string): Promise<Kategori> {
  let kategori: Kategori | undefined;
  try {
    kategori = await perbaruiKategori(id, nama);
  } catch (error) {
    throw jelaskanDobel(error, nama);
  }
  if (!kategori) throw tidakDitemukan();
  return kategori;
}

/**
 * Menghapus kategori yang belum dipakai aspirasi.
 * Input: id. Gagal: 404, atau 409 kalau masih dipakai.
 */
export async function hapusKategori(id: number): Promise<void> {
  try {
    if (!(await hapusBarisKategori(id))) throw tidakDitemukan();
  } catch (error) {
    // Pemakaian dijaga foreign key, jadi tetap aman walaupun ada aspirasi yang masuk bersamaan.
    if (!errorDatabase(error, MASIH_DIPAKAI)) throw error;
    throw new HTTPException(409, {
      message: "Kategori masih dipakai aspirasi, jadi tidak bisa dihapus",
    });
  }
}
