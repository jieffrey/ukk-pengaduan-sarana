import { HTTPException } from "hono/http-exception";
import type { PostgresError } from "postgres";
import { errorDatabase, MASIH_DIPAKAI } from "../../lib/error-database";
import type { Sesi } from "../../lib/token";
import { inputSalah } from "../../lib/validasi";
import { type AspirasiBaru, ambilFotoAspirasi, simpanAspirasi } from "./aspirasi.repository";
import { hapusFoto, kirimFoto, simpanFoto } from "./foto";

/** Membuat error 404 yang sama untuk aspirasi yang tidak ada dan yang milik siswa lain. */
export function aspirasiTidakDitemukan(): HTTPException {
  return new HTTPException(404, { message: "Aspirasi tidak ditemukan" });
}

/**
 * Memastikan sebuah aspirasi boleh dibuka oleh pengguna yang login.
 * Input: sesi dan NIS pemilik. Gagal: 404 kalau siswa membuka milik siswa lain.
 */
export function pastikanBolehLihat(sesi: Sesi, nisPemilik: string): void {
  if (sesi.role === "siswa" && sesi.id !== nisPemilik) throw aspirasiTidakDitemukan();
}

function jelaskanGagalSimpan(error: unknown): unknown {
  if (!errorDatabase(error, MASIH_DIPAKAI)) return error;
  // Foreign key gagal berarti kategori atau akun siswanya sudah dihapus admin.
  const kolom = (error as PostgresError).constraint_name ?? "";
  return kolom.includes("kategori")
    ? inputSalah("Kategori tidak ditemukan. Pilih kategori lain")
    : new HTTPException(401, { message: "Akun sudah tidak terdaftar" });
}

/**
 * Mengirim aspirasi baru, dengan atau tanpa foto.
 * Input: data aspirasi dan file foto atau null. Output: id_aspirasi. Gagal: 400, 401, atau 413.
 */
export async function kirimAspirasi(
  data: Omit<AspirasiBaru, "foto">,
  file: File | null,
): Promise<number> {
  const foto = file ? await simpanFoto(file) : null;
  try {
    return await simpanAspirasi({ ...data, foto });
  } catch (error) {
    // Transaksi sudah dibatalkan database, tinggal fotonya yang perlu dibersihkan.
    if (foto) await hapusFoto(foto);
    throw jelaskanGagalSimpan(error);
  }
}

/**
 * Mengambil foto aspirasi untuk pemiliknya atau admin.
 * Input: sesi dan id_aspirasi. Output: Response gambar. Gagal: 404.
 */
export async function bukaFoto(sesi: Sesi, idAspirasi: number): Promise<Response> {
  const aspirasi = await ambilFotoAspirasi(idAspirasi);
  if (!aspirasi) throw aspirasiTidakDitemukan();
  pastikanBolehLihat(sesi, aspirasi.nis);

  const foto = aspirasi.foto ? await kirimFoto(aspirasi.foto) : null;
  if (!foto) throw new HTTPException(404, { message: "Aspirasi ini tidak punya foto" });
  return foto;
}
