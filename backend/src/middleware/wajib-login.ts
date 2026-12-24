import type { Context, MiddlewareHandler } from "hono";
import { getCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { bacaToken, type Role, type Sesi } from "../lib/token";

export const NAMA_COOKIE = "token";

export type EnvSesi = { Variables: { sesi: Sesi } };

// Aplikasi HP tidak memakai cookie, jadi tokennya dikirim lewat header di setiap permintaan.
function ambilToken(c: Context): string | undefined {
  const bearer = /^Bearer (\S+)$/i.exec(c.req.header("Authorization") ?? "");
  return bearer?.[1] ?? getCookie(c, NAMA_COOKIE);
}

/**
 * Middleware yang hanya meloloskan pengguna yang sudah login dengan role tertentu.
 * Token dibaca dari header Authorization, atau dari cookie kalau headernya tidak ada.
 * Input: role yang boleh lewat. Output: sesi tersimpan di context. Gagal: 401 atau 403.
 */
export function wajibLogin(...roleBoleh: Role[]): MiddlewareHandler<EnvSesi> {
  return async (c, next) => {
    const token = ambilToken(c);
    const sesi = token ? await bacaToken(token) : null;
    if (!sesi) {
      throw new HTTPException(401, {
        message: "Belum login atau sesi sudah habis. Masuk lagi untuk melanjutkan",
      });
    }
    if (!roleBoleh.includes(sesi.role)) {
      throw new HTTPException(403, {
        message: "Akun ini tidak berhak membuka data tersebut. Masuk dengan akun yang sesuai",
      });
    }
    c.set("sesi", sesi);
    await next();
  };
}
