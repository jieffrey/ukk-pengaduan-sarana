import { sql } from "../../db/client";
import type { Kategori } from "../kategori/kategori.repository";

/** Mencari kategori. Input: nama persisnya. Output: kategori, atau undefined kalau tidak ada. */
export async function cariKategori(nama: string) {
  const [kategori] = await sql<Kategori[]>`
    SELECT id_kategori, ket_kategori FROM kategori WHERE ket_kategori = ${nama}
  `;
  return kategori;
}
