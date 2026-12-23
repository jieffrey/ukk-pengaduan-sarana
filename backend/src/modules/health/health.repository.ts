import { sql } from "../../db/client";

/** Menjalankan query paling ringan untuk memastikan database terhubung. Gagal: error koneksi. */
export async function pingDatabase(): Promise<void> {
  await sql`select 1`;
}
