import type { MiddlewareHandler } from "hono";
import { getCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { bacaToken, type Role, type Sesi } from "../lib/token";

export const NAMA_COOKIE = "token";

export type EnvSesi = { Variables: { sesi: Sesi } };

/**
 * Middleware yang hanya meloloskan pengguna yang sudah login dengan role tertentu.
 * Input: role yang boleh lewat. Output: sesi tersimpan di context. Gagal: 401 atau 403.
 */
export function wajibLogin(...roleBoleh: Role[]): MiddlewareHandler<EnvSesi> {
  return async (c, next) => {
    const token = getCookie(c, NAMA_COOKIE);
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
