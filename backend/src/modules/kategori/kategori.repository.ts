import { sql } from "../../db/client";

export type Kategori = { id_kategori: number; ket_kategori: string };

/** Mengambil semua kategori, urut sesuai id. Output: daftar kategori. */
export async function ambilSemuaKategori(): Promise<Kategori[]> {
  return sql<Kategori[]>`SELECT id_kategori, ket_kategori FROM kategori ORDER BY id_kategori`;
}

/** Menyimpan kategori baru. Input: nama. Output: kategori yang tersimpan. */
export async function simpanKategori(nama: string) {
  const [kategori] = await sql<Kategori[]>`
    INSERT INTO kategori (ket_kategori) VALUES (${nama}) RETURNING id_kategori, ket_kategori
  `;
  return kategori;
}

/** Mengubah nama kategori. Input: id dan nama baru. Output: kategori, atau undefined kalau tidak ada. */
export async function perbaruiKategori(id: number, nama: string) {
  const [kategori] = await sql<Kategori[]>`
    UPDATE kategori SET ket_kategori = ${nama} WHERE id_kategori = ${id}
    RETURNING id_kategori, ket_kategori
  `;
  return kategori;
}

/** Menghapus kategori. Input: id. Output: true kalau ada yang terhapus. */
export async function hapusBarisKategori(id: number): Promise<boolean> {
  const hasil = await sql`DELETE FROM kategori WHERE id_kategori = ${id}`;
  return hasil.count > 0;
}
