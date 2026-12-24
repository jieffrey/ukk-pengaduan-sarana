import type { MiddlewareHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import { hitungHash } from "../lib/kunci-alat";
import { type Alat, catatAktif } from "../modules/perangkat/perangkat.repository";

export type EnvAlat = { Variables: { alat: Alat } };

/**
 * Middleware yang hanya meloloskan panel, dikenali dari kunci di header X-Kunci-Alat.
 * Output: panel dan ruangannya tersimpan di context, dan waktunya tercatat. Gagal: 401.
 */
export const wajibAlat: MiddlewareHandler<EnvAlat> = async (c, next) => {
  const kunci = c.req.header("X-Kunci-Alat");
  const alat = kunci ? await catatAktif(hitungHash(kunci)) : undefined;
  if (!alat) {
    throw new HTTPException(401, { message: "Kunci alat salah atau sudah diganti" });
  }
  c.set("alat", alat);
  await next();
};
