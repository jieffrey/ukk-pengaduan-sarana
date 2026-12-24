import { sql } from "../../db/client";

/** `uid_kartu` kosong berarti siswanya belum punya kartu untuk panel. */
export type Siswa = { nis: string; nama: string; kelas: string; uid_kartu: string | null };

/**
 * Mengambil daftar siswa tanpa password, urut kelas lalu nama.
 * Input: potongan NIS, nama, atau kelas (teks kosong berarti semua). Output: daftar siswa.
 */
export async function ambilSemuaSiswa(cari: string): Promise<Siswa[]> {
  // Tanda % dan _ dari pengguna dicari apa adanya, bukan sebagai wildcard.
  const pola = `%${cari.replace(/[\\%_]/g, "\\$&")}%`;
  return sql<Siswa[]>`
    SELECT nis, nama, kelas, uid_kartu FROM siswa
    ${cari ? sql`WHERE nis LIKE ${pola} OR nama ILIKE ${pola} OR kelas ILIKE ${pola}` : sql``}
    ORDER BY kelas, nama
  `;
}

/** Menyimpan siswa baru. Input: data siswa dan hash password. Output: siswa tanpa password. */
export async function simpanSiswa(siswa: Siswa, hashPassword: string) {
  const [baru] = await sql<Siswa[]>`
    INSERT INTO siswa (nis, nama, kelas, uid_kartu, password)
    VALUES (${siswa.nis}, ${siswa.nama}, ${siswa.kelas}, ${siswa.uid_kartu}, ${hashPassword})
    RETURNING nis, nama, kelas, uid_kartu
  `;
  return baru;
}

/**
 * Mengubah data siswa.
 * Input: data siswa, dan hash password baru atau null untuk mempertahankan yang lama.
 * Output: siswa tanpa password, atau undefined kalau NIS tidak ada.
 */
export async function perbaruiSiswa(siswa: Siswa, hashPassword: string | null) {
  const [hasil] = await sql<Siswa[]>`
    UPDATE siswa
    SET nama = ${siswa.nama}, kelas = ${siswa.kelas}, uid_kartu = ${siswa.uid_kartu},
      password = COALESCE(${hashPassword}, password)
    WHERE nis = ${siswa.nis}
    RETURNING nis, nama, kelas, uid_kartu
  `;
  return hasil;
}

/** Menghapus siswa. Input: NIS. Output: true kalau ada yang terhapus. */
export async function hapusBarisSiswa(nis: string): Promise<boolean> {
  const hasil = await sql`DELETE FROM siswa WHERE nis = ${nis}`;
  return hasil.count > 0;
}
