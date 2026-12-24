import Constants from "expo-constants";

// Foto dari jaringan yang lambat butuh waktu, jadi batasnya tidak terlalu pendek.
const BATAS_WAKTU = 20_000;

/** Error dari API dengan pesan yang siap ditampilkan ke pengguna. */
export class GagalApi extends Error {
  constructor(
    readonly status: number,
    pesan: string,
  ) {
    super(pesan);
  }
}

function cariAlamatServer(): string {
  const diisi = process.env.EXPO_PUBLIC_API_URL;
  if (diisi) return diisi.replace(/\/+$/, "");
  // hostUri berisi alamat laptop yang menjalankan Expo, contoh "192.168.43.10:8081". Backend jalan di
  // laptop yang sama dengan port 4000.
  const host = Constants.expoConfig?.hostUri?.split(":")[0] || "localhost";
  return `http://${host}:4000`;
}

const ALAMAT_SERVER = cariAlamatServer();
const ALAMAT_API = `${ALAMAT_SERVER}/api/v1`;

// Token hanya dipegang berkas ini. Halaman lain tidak perlu tahu cara mengirimnya.
let token: string | null = null;
let saatSesiHabis = () => {};

/** Memasang token untuk permintaan berikutnya. Input: token, atau null setelah keluar. */
export function aturToken(baru: string | null): void {
  token = baru;
}

/** Memasang fungsi yang dipanggil saat backend menolak token (401). */
export function aturSesiHabis(fungsi: () => void): void {
  saatSesiHabis = fungsi;
}

/**
 * Memanggil backend atas nama siswa yang login.
 * Input: method, path API, dan isi berupa objek (dikirim sebagai JSON) atau FormData.
 * Output: seluruh isi response, misalnya { data, meta }. Gagal: GagalApi.
 */
export async function panggil<T>(
  method: "GET" | "POST" | "PUT" | "DELETE",
  path: string,
  isi?: object | FormData,
): Promise<T> {
  const berupaForm = isi instanceof FormData;
  const headers: Record<string, string> = { "X-Klien": "mobile" };
  const tokenDipakai = token;
  if (tokenDipakai) headers.Authorization = `Bearer ${tokenDipakai}`;
  if (isi && !berupaForm) headers["Content-Type"] = "application/json";

  // Tanpa batas waktu, HP yang salah jaringan akan menunggu terus tanpa pesan.
  const pembatas = new AbortController();
  const pengatur = setTimeout(() => pembatas.abort(), BATAS_WAKTU);
  let res: Response;
  try {
    res = await fetch(ALAMAT_API + path, {
      method,
      headers,
      body: berupaForm ? isi : isi && JSON.stringify(isi),
      signal: pembatas.signal,
    });
  } catch {
    // Alamatnya ikut ditulis, supaya kelihatan kalau HP menghubungi laptop yang salah.
    throw new GagalApi(
      0,
      `Server di ${ALAMAT_SERVER} tidak bisa dihubungi. Pastikan HP dan laptop ada di jaringan yang sama, lalu coba lagi.`,
    );
  } finally {
    clearTimeout(pengatur);
  }

  const body = (await res.json().catch(() => null)) as (T & { message?: string }) | null;
  // Kalau siswa sudah masuk lagi selama menunggu jawaban, sesi barunya jangan ikut dikeluarkan.
  if (res.status === 401 && tokenDipakai && tokenDipakai === token) saatSesiHabis();
  if (!res.ok || !body) {
    throw new GagalApi(res.status, body?.message ?? "Server sedang bermasalah. Coba lagi nanti.");
  }
  return body;
}

/**
 * Alamat foto aspirasi beserta tokennya, karena foto hanya boleh dilihat pemilik dan admin.
 * Input: id aspirasi. Output: isian `source` untuk komponen Image.
 */
export function sumberFoto(id: number): { uri: string; headers: Record<string, string> } {
  return {
    uri: `${ALAMAT_API}/aspirasi/${id}/foto`,
    headers: { Authorization: `Bearer ${token}` },
  };
}

/**
 * Memeriksa apakah kirimannya ditolak karena data sudah lebih dulu berubah, misalnya dari web (409).
 * Input: error dari blok catch. Output: true kalau bentrok.
 */
export function bentrok(error: unknown): boolean {
  return error instanceof GagalApi && error.status === 409;
}

/**
 * Mengambil pesan dari error apa pun untuk ditampilkan.
 * Input: error dari blok catch. Output: pesan.
 */
export function pesanError(error: unknown): string {
  return error instanceof GagalApi ? error.message : "Terjadi kesalahan. Tutup lalu buka lagi.";
}
