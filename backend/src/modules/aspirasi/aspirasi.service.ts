import { HTTPException } from "hono/http-exception";
import type { PostgresError } from "postgres";
import { susunCsv } from "../../lib/csv";
import { errorDatabase, MASIH_DIPAKAI } from "../../lib/error-database";
import type { Sesi } from "../../lib/token";
import { inputSalah } from "../../lib/validasi";
import { waktuWib } from "../../lib/waktu";
import {
  type AspirasiBaru,
  ambilFotoAspirasi,
  ambilSemuaAspirasi,
  type FilterAspirasi,
  simpanAspirasi,
} from "./aspirasi.repository";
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

/** Nilai status di database tetap `Proses`. Di file unduhan ditulis sama seperti di layar. */
const TULISAN_STATUS = { Menunggu: "Menunggu", Proses: "Diproses", Selesai: "Selesai" } as const;

const RUANGAN_TIDAK_ADA = "Ruangan tidak ditemukan. Pilih ruangan lain di denah";

/**
 * Menjelaskan foreign key yang gagal, yaitu data yang dihapus admin sebelum aspirasi tersimpan.
 * Input: error apa pun. Output: error 400 atau 401 yang bisa dibaca pengguna, atau error semula.
 */
export function jelaskanDataTerhapus(error: unknown): unknown {
  if (!errorDatabase(error, MASIH_DIPAKAI)) return error;
  const kolom = (error as PostgresError).constraint_name ?? "";
  if (kolom.includes("kategori"))
    return inputSalah("Kategori tidak ditemukan. Pilih kategori lain");
  if (kolom.includes("ruangan")) return inputSalah(RUANGAN_TIDAK_ADA);
  return new HTTPException(401, { message: "Akun sudah tidak terdaftar" });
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
    const idAspirasi = await simpanAspirasi({ ...data, foto });
    if (!idAspirasi) throw inputSalah(RUANGAN_TIDAK_ADA);
    return idAspirasi;
  } catch (error) {
    // Transaksi sudah dibatalkan database, tinggal fotonya yang perlu dibersihkan.
    if (foto) await hapusFoto(foto);
    throw jelaskanDataTerhapus(error);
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

/**
 * Menyusun file CSV berisi semua aspirasi yang cocok dengan filter, dari yang terbaru.
 * Input: filter yang sama dengan daftar aspirasi. Output: isi file CSV.
 */
export async function susunUnduhan(filter: FilterAspirasi): Promise<string> {
  const daftar = await ambilSemuaAspirasi(filter);
  return susunCsv(
    [
      "Tanggal",
      "Lokasi",
      "Kategori",
      "Keterangan",
      "NIS",
      "Siswa",
      "Kelas",
      "Saya juga",
      "Status",
      "Umpan balik",
      "Diperbarui",
    ],
    daftar.map((aspirasi) => [
      waktuWib(aspirasi.dibuat_pada),
      aspirasi.lokasi,
      aspirasi.ket_kategori,
      aspirasi.ket,
      aspirasi.nis,
      aspirasi.nama_siswa,
      aspirasi.kelas,
      aspirasi.jumlah_dukungan,
      TULISAN_STATUS[aspirasi.status],
      aspirasi.feedback,
      waktuWib(aspirasi.diperbarui_pada),
    ]),
  );
}
