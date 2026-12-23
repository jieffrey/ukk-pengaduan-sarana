import { sign, verify } from "hono/jwt";
import { env } from "../config/env";

export type Role = "siswa" | "admin";

/** Pengguna yang sedang login. `id` berisi NIS untuk siswa, dan id_admin untuk admin. */
export type Sesi = { role: Role; id: string };

export const UMUR_TOKEN_DETIK = 8 * 60 * 60;

/**
 * Membuat JWT untuk pengguna yang berhasil login.
 * Input: sesi. Output: token yang berlaku 8 jam.
 */
export function buatToken(sesi: Sesi): Promise<string> {
  const kedaluwarsa = Math.floor(Date.now() / 1000) + UMUR_TOKEN_DETIK;
  return sign({ sub: sesi.id, role: sesi.role, exp: kedaluwarsa }, env.jwtSecret, "HS256");
}

/**
 * Memeriksa tanda tangan dan masa berlaku token.
 * Input: token dari cookie. Output: sesi, atau null kalau token tidak sah.
 */
export async function bacaToken(token: string): Promise<Sesi | null> {
  try {
    const { sub, role } = await verify(token, env.jwtSecret, "HS256");
    if (typeof sub !== "string" || (role !== "siswa" && role !== "admin")) return null;
    return { id: sub, role };
  } catch {
    return null;
  }
}
