/** Error dari API dengan pesan yang siap ditampilkan ke pengguna. */
export class GagalApi extends Error {
  constructor(
    readonly status: number,
    pesan: string,
  ) {
    super(pesan);
  }
}

const PESAN_TIDAK_TERHUBUNG =
  "Server tidak bisa dihubungi. Pastikan backend sudah jalan, lalu coba lagi.";

/**
 * Mengirim perubahan dari browser ke backend lewat /api/v1.
 * Input: method, path API, isi berupa objek (dikirim sebagai JSON) atau FormData, dan sinyal kalau
 * pengirimannya bisa dibatalkan.
 * Output: isi `data` dari response. Gagal: GagalApi.
 */
export async function kirim<T>(
  method: "POST" | "PUT" | "PATCH" | "DELETE",
  path: string,
  isi?: object | FormData,
  sinyal?: AbortSignal,
): Promise<T> {
  const berupaForm = isi instanceof FormData;
  let res: Response;
  try {
    res = await fetch(`/api/v1${path}`, {
      method,
      headers: isi && !berupaForm ? { "Content-Type": "application/json" } : undefined,
      body: isi && (berupaForm ? isi : JSON.stringify(isi)),
      signal: sinyal,
    });
  } catch {
    throw new GagalApi(0, PESAN_TIDAK_TERHUBUNG);
  }

  // Kalau backend mati, proxy Next.js membalas 500 tanpa JSON.
  const body = (await res.json().catch(() => null)) as { data: T; message?: string } | null;
  if (!body) throw new GagalApi(res.status, PESAN_TIDAK_TERHUBUNG);
  if (!res.ok) throw new GagalApi(res.status, body.message ?? "Terjadi kesalahan di server");
  return body.data;
}

/**
 * Mengambil pesan dari error apa pun untuk ditampilkan di form.
 * Input: error dari blok catch. Output: pesan.
 */
export function pesanError(error: unknown): string {
  return error instanceof GagalApi ? error.message : "Terjadi kesalahan. Muat ulang halaman ini.";
}

/**
 * Memeriksa apakah permintaan ditolak karena datanya sudah berubah atau masih dipakai (409).
 * Input: error dari blok catch. Output: true kalau bentrok.
 */
export function bentrok(error: unknown): boolean {
  return error instanceof GagalApi && error.status === 409;
}
