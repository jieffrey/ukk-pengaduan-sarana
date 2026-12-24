import { HTTPException } from "hono/http-exception";
import type { PostgresError } from "postgres";
import { DATA_DOBEL, errorDatabase, MASIH_DIPAKAI } from "../../lib/error-database";
import { bentrok } from "../../lib/validasi";
import { hapusBarisSiswa, perbaruiSiswa, type Siswa, simpanSiswa } from "./siswa.repository";

function tidakDitemukan(): HTTPException {
  return new HTTPException(404, { message: "Siswa tidak ditemukan" });
}

// Yang dobel bisa NIS atau kartunya, dibedakan dari nama aturannya di database.
function jelaskanDobel(error: unknown, siswa: Siswa): unknown {
  if (!errorDatabase(error, DATA_DOBEL)) return error;
  return (error as PostgresError).constraint_name === "siswa_uid_kartu_key"
    ? bentrok(`Kartu ${siswa.uid_kartu} sudah dipakai siswa lain`)
    : bentrok(`NIS ${siswa.nis} sudah terdaftar`);
}

/**
 * Menambah siswa dengan password yang sudah di-hash.
 * Input: data siswa dan password asli. Output: siswa tanpa password.
 * Gagal: 409 kalau NIS sudah terdaftar atau kartunya dipakai siswa lain.
 */
export async function tambahSiswa(siswa: Siswa, password: string): Promise<Siswa | undefined> {
  const hash = await Bun.password.hash(password);
  try {
    return await simpanSiswa(siswa, hash);
  } catch (error) {
    throw jelaskanDobel(error, siswa);
  }
}

/**
 * Mengubah nama, kelas, kartu, dan password siswa.
 * Input: data siswa, dan password baru atau null kalau tidak diganti. Output: siswa.
 * Gagal: 404, atau 409 kalau kartunya dipakai siswa lain.
 */
export async function ubahSiswa(siswa: Siswa, password: string | null): Promise<Siswa> {
  const hash = password === null ? null : await Bun.password.hash(password);
  let hasil: Siswa | undefined;
  try {
    hasil = await perbaruiSiswa(siswa, hash);
  } catch (error) {
    throw jelaskanDobel(error, siswa);
  }
  if (!hasil) throw tidakDitemukan();
  return hasil;
}

/**
 * Menghapus siswa yang belum pernah mengirim aspirasi.
 * Input: NIS. Gagal: 404, atau 409 kalau siswa punya aspirasi.
 */
export async function hapusSiswa(nis: string): Promise<void> {
  try {
    if (!(await hapusBarisSiswa(nis))) throw tidakDitemukan();
  } catch (error) {
    if (!errorDatabase(error, MASIH_DIPAKAI)) throw error;
    throw new HTTPException(409, { message: "Siswa punya aspirasi, jadi tidak bisa dihapus" });
  }
}
