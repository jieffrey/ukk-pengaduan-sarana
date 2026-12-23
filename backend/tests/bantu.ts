import { sql } from "../src/db/client";

/** Mengosongkan semua tabel data. Menolak jalan di database yang namanya tidak berakhiran _test. */
export async function kosongkanDatabase(): Promise<void> {
  const [baris] = await sql<{ nama: string }[]>`SELECT current_database() AS nama`;
  if (!baris?.nama.endsWith("_test")) {
    throw new Error(`Ditolak mengosongkan database "${baris?.nama}"`);
  }
  await sql`
    TRUNCATE histori_aspirasi, aspirasi, input_aspirasi, kategori, siswa, admin RESTART IDENTITY
  `;
}
