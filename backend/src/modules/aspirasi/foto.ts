import { unlink } from "node:fs/promises";
import { bodyLimit } from "hono/body-limit";
import { HTTPException } from "hono/http-exception";
import { env } from "../../config/env";
import { inputSalah } from "../../lib/validasi";

export const UKURAN_FOTO_MAKS = 8 * 1024 * 1024;

const TIPE_FOTO = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };
type Ekstensi = keyof typeof TIPE_FOTO;

/**
 * Mengenali jenis foto dari byte pertamanya, karena nama dan tipe file bisa dipalsukan.
 * Input: isi file. Output: ekstensi, atau null kalau bukan JPG, PNG, atau WebP.
 */
export function kenaliFoto(isi: Uint8Array): Ekstensi | null {
  const cocok = (mulai: number, tanda: number[]) =>
    tanda.every((byte, urutan) => isi[mulai + urutan] === byte);

  if (cocok(0, [0xff, 0xd8, 0xff])) return "jpg";
  if (cocok(0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  // WebP diawali "RIFF", lalu 4 byte ukuran, lalu "WEBP".
  if (cocok(0, [0x52, 0x49, 0x46, 0x46]) && cocok(8, [0x57, 0x45, 0x42, 0x50])) return "webp";
  return null;
}

function fotoTerlaluBesar(): HTTPException {
  return new HTTPException(413, { message: "Foto maksimal 8 MB. Pilih foto yang lebih kecil" });
}

/** Middleware yang menolak kiriman terlalu besar sebelum seluruh isinya diterima. Gagal: 413. */
export const batasiUkuranFoto = bodyLimit({
  // Sisa 1 MB untuk isian teks dan pembungkus multipart.
  maxSize: UKURAN_FOTO_MAKS + 1024 * 1024,
  onError: () => {
    throw fotoTerlaluBesar();
  },
});

/**
 * Mengambil foto dari isian form.
 * Input: nilai isian. Output: file, atau null kalau tidak diisi. Gagal: 400 kalau bukan file.
 */
export function bacaFoto(nilai: unknown): File | null {
  if (nilai === undefined || nilai === "") return null;
  if (!(nilai instanceof File)) throw inputSalah("Foto harus berupa file");
  // Browser tetap mengirim file berukuran 0 kalau tidak ada foto yang dipilih.
  return nilai.size === 0 ? null : nilai;
}

/**
 * Memeriksa ukuran dan jenis foto.
 * Input: file dari form. Output: isi foto dan ekstensinya. Gagal: 400 atau 413.
 */
export async function periksaFoto(file: File) {
  if (file.size > UKURAN_FOTO_MAKS) throw fotoTerlaluBesar();

  const isi = new Uint8Array(await file.arrayBuffer());
  const ekstensi = kenaliFoto(isi);
  if (!ekstensi) throw inputSalah("Foto harus berupa file JPG, PNG, atau WebP");
  return { isi, ekstensi };
}

/**
 * Memeriksa lalu menyimpan foto dengan nama acak.
 * Input: file dari form. Output: nama file yang tersimpan. Gagal: 400 atau 413.
 */
export async function simpanFoto(file: File): Promise<string> {
  const { isi, ekstensi } = await periksaFoto(file);
  const nama = `${crypto.randomUUID()}.${ekstensi}`;
  await Bun.write(`${env.uploadDir}/${nama}`, isi);
  return nama;
}

/** Menghapus foto yang batal dipakai. Input: nama file dari simpanFoto. */
export async function hapusFoto(nama: string): Promise<void> {
  await unlink(`${env.uploadDir}/${nama}`);
}

/**
 * Menyiapkan foto untuk dikirim ke browser.
 * Input: nama file dari database. Output: Response gambar, atau null kalau filenya hilang.
 */
export async function kirimFoto(nama: string): Promise<Response | null> {
  const file = Bun.file(`${env.uploadDir}/${nama}`);
  if (!(await file.exists())) return null;

  const ekstensi = nama.split(".").at(-1) as Ekstensi;
  return new Response(file, {
    headers: {
      "Content-Type": TIPE_FOTO[ekstensi],
      "X-Content-Type-Options": "nosniff",
      // Foto bersifat pribadi, jadi tidak boleh tertinggal di komputer yang dipakai bergantian.
      "Cache-Control": "private, no-store",
    },
  });
}
