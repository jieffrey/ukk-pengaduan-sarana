import { readdir } from "node:fs/promises";
import type { Sql } from "postgres";
import { sql } from "./client";

const FOLDER_MIGRASI = `${import.meta.dir}/migrations`;

/**
 * Menjalankan file migrasi yang belum pernah jalan, urut sesuai nama file.
 * Tiap file berada dalam satu transaksi, jadi file yang gagal tidak tersimpan setengah.
 * Input: koneksi database. Output: daftar nama file yang baru dijalankan.
 */
export async function jalankanMigrasi(db: Sql): Promise<string[]> {
  await db`
    CREATE TABLE IF NOT EXISTS migrasi (
      nama_file       VARCHAR(255) PRIMARY KEY,
      dijalankan_pada TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  const tercatat = await db<{ nama_file: string }[]>`SELECT nama_file FROM migrasi`;
  const sudahJalan = new Set(tercatat.map((baris) => baris.nama_file));

  const semuaFile = (await readdir(FOLDER_MIGRASI)).filter((nama) => nama.endsWith(".sql")).sort();
  const belumJalan = semuaFile.filter((nama) => !sudahJalan.has(nama));

  for (const nama of belumJalan) {
    const isi = await Bun.file(`${FOLDER_MIGRASI}/${nama}`).text();
    await db.begin(async (tx) => {
      await tx.unsafe(isi).simple();
      await tx`INSERT INTO migrasi (nama_file) VALUES (${nama})`;
    });
  }
  return belumJalan;
}

if (import.meta.main) {
  const dijalankan = await jalankanMigrasi(sql);
  console.log(
    dijalankan.length > 0
      ? `Migrasi dijalankan: ${dijalankan.join(", ")}`
      : "Tidak ada migrasi baru.",
  );
  await sql.end();
}
