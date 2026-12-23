import postgres from "postgres";

/** Kode error PostgreSQL yang ditangani aplikasi. */
export const DATA_DOBEL = "23505";
export const MASIH_DIPAKAI = "23503";

/**
 * Memeriksa apakah sebuah error berasal dari aturan database tertentu.
 * Input: error dan kode PostgreSQL. Output: true kalau cocok.
 */
export function errorDatabase(error: unknown, kode: string): boolean {
  return error instanceof postgres.PostgresError && error.code === kode;
}
