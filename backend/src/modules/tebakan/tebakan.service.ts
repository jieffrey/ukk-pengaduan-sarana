import { env } from "../../config/env";
import { periksaFoto } from "../aspirasi/foto";
import type { Kategori } from "../kategori/kategori.repository";
import { cariKategori } from "./tebakan.repository";

const BATAS_WAKTU = 5000;

/** Kelas yang dikenali model dan nama kategorinya di database. Dipakai juga oleh tombol di panel. */
export const NAMA_KATEGORI: Record<string, string> = {
  ac: "AC",
  lampu: "Lampu",
  meja_kursi: "Meja/Kursi",
  proyektor: "Proyektor",
};

/**
 * Meneruskan foto ke server ML.
 * Input: foto. Output: nama kelas, atau null kalau modelnya ragu, servernya mati, atau terlalu lama.
 */
async function tanyaServerMl(foto: File): Promise<string | null> {
  const form = new FormData();
  form.set("file", foto);
  try {
    const res = await fetch(`${env.mlUrl}/predict`, {
      method: "POST",
      body: form,
      signal: AbortSignal.timeout(BATAS_WAKTU),
    });
    if (!res.ok) return null;
    const { kelas, yakin } = (await res.json()) as { kelas: string; yakin: boolean };
    return yakin ? kelas : null;
  } catch {
    // Tebakan hanya bantuan. Siswa tetap bisa memilih kategorinya sendiri, jadi ini bukan error.
    return null;
  }
}

/**
 * Menebak kategori dari foto. Fotonya tidak disimpan.
 * Input: foto. Output: kategori, atau null kalau tidak ada tebakan. Gagal: 400 atau 413.
 */
export async function tebakKategori(foto: File): Promise<Kategori | null> {
  await periksaFoto(foto);
  const kelas = await tanyaServerMl(foto);
  const nama = kelas && NAMA_KATEGORI[kelas];
  if (!nama) return null;
  // Tidak ketemu kalau admin sudah menghapus kategorinya atau mengganti namanya.
  return (await cariKategori(nama)) ?? null;
}
