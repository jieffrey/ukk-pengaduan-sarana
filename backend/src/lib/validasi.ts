import type { Context } from "hono";
import { HTTPException } from "hono/http-exception";

/**
 * Membuat error 400 yang pesannya dikirim ke pengguna.
 * Input: pesan. Output: HTTPException untuk di-throw.
 */
export function inputSalah(pesan: string): HTTPException {
  return new HTTPException(400, { message: pesan });
}

/**
 * Membuat error 409, untuk permintaan yang benar bentuknya tapi bertabrakan dengan data sekarang.
 * Input: pesan. Output: HTTPException untuk di-throw.
 */
export function bentrok(pesan: string): HTTPException {
  return new HTTPException(409, { message: pesan });
}

/**
 * Membaca body JSON dan memastikan bentuknya objek.
 * Input: context Hono. Output: isi body. Gagal: 400.
 */
export async function bacaJson(c: Context): Promise<Record<string, unknown>> {
  const body: unknown = await c.req.json().catch(() => null);
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw inputSalah("Body harus berupa objek JSON");
  }
  return body as Record<string, unknown>;
}

/**
 * Membaca body multipart, yaitu form yang bisa membawa file.
 * Input: context Hono. Output: isi form. Gagal: 400.
 */
export async function bacaForm(c: Context): Promise<Record<string, unknown>> {
  return c.req.parseBody().catch(() => {
    throw inputSalah("Form tidak bisa dibaca. Kirim sebagai multipart/form-data");
  });
}

/**
 * Memeriksa teks yang boleh kosong, sekaligus membuang spasi di ujungnya.
 * Input: nilai mentah, nama kolom untuk pesan, dan panjang maksimal.
 * Output: teks bersih, atau teks kosong kalau tidak diisi. Gagal: 400.
 */
export function teksOpsional(nilai: unknown, label: string, maks: number): string {
  if (nilai === undefined || nilai === null) return "";
  if (typeof nilai !== "string") throw inputSalah(`${label} harus berupa teks`);

  // Browser mengirim baris baru sebagai \r\n. Tanpa ini tiap baris terhitung dua karakter, dan teks
  // yang pas di batas maksimal menurut form ditolak di sini.
  const teks = nilai.replaceAll("\r\n", "\n").trim();
  if (teks.length > maks) throw inputSalah(`${label} maksimal ${maks} karakter`);
  // PostgreSQL menolak karakter NUL di dalam teks.
  if (teks.includes("\0")) throw inputSalah(`${label} berisi karakter yang tidak didukung`);
  return teks;
}

/**
 * Memeriksa teks yang wajib diisi, dengan aturan yang sama seperti teksOpsional.
 * Input: nilai mentah, nama kolom untuk pesan, dan panjang maksimal. Output: teks bersih. Gagal: 400.
 */
export function teksWajib(nilai: unknown, label: string, maks: number): string {
  const teks = teksOpsional(nilai, label, maks);
  if (teks === "") throw inputSalah(`${label} wajib diisi`);
  return teks;
}

/**
 * Memeriksa password tanpa mengubah isinya, karena spasi di password bisa disengaja.
 * Input: nilai mentah dan panjang minimal. Output: password. Gagal: 400.
 */
export function passwordWajib(nilai: unknown, min = 1): string {
  if (typeof nilai !== "string" || nilai === "") throw inputSalah("Password wajib diisi");
  if (nilai.length < min) throw inputSalah(`Password minimal ${min} karakter`);
  if (nilai.length > 100) throw inputSalah("Password maksimal 100 karakter");
  return nilai;
}

/**
 * Membaca id angka dari alamat, misalnya /kategori/3.
 * Input: context Hono dan nama data untuk pesan. Output: id. Gagal: 404, karena data dengan id
 * seperti itu pasti tidak ada.
 */
export function idDariPath(c: Context, label: string): number {
  const teks = c.req.param("id") ?? "";
  // Sembilan digit selalu muat di kolom INT.
  if (!/^\d{1,9}$/.test(teks)) {
    throw new HTTPException(404, { message: `${label} tidak ditemukan` });
  }
  return Number(teks);
}

/**
 * Membaca bilangan bulat positif. Form dan query mengirim angka sebagai teks, JSON sebagai angka.
 * Input: nilai mentah, nama kolom untuk pesan, dan nilai maksimal. Output: angka. Gagal: 400.
 */
export function angkaWajib(nilai: unknown, label: string, maks = 999_999_999): number {
  const teks = teksWajib(typeof nilai === "number" ? String(nilai) : nilai, label, 20);
  const angka = Number(teks);
  if (!/^\d+$/.test(teks) || angka < 1 || angka > maks) {
    throw inputSalah(`${label} harus berupa angka 1 sampai ${maks}`);
  }
  return angka;
}

/**
 * Membaca pembagian halaman dari query.
 * Input: context Hono. Output: nomor halaman (bawaan 1) dan jumlah baris (bawaan 10). Gagal: 400.
 */
export function bacaHalaman(c: Context): { halaman: number; perHalaman: number } {
  return {
    halaman: angkaWajib(c.req.query("halaman") || 1, "Halaman"),
    perHalaman: angkaWajib(c.req.query("per_halaman") || 10, "Per halaman", 100),
  };
}
