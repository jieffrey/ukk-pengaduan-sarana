import { Hono } from "hono";
import { angkaWajib, bacaJson, idDariPath } from "../../lib/validasi";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { ambilSemuaPerangkat } from "./perangkat.repository";
import { gantiKunci, hapusPerangkat, tambahPerangkat } from "./perangkat.service";

/** Pengelolaan panel oleh admin. Endpoint yang dipanggil alatnya sendiri ada di modul panel. */
export const perangkatRoutes = new Hono<EnvSesi>();

perangkatRoutes.use(wajibLogin("admin"));

perangkatRoutes.get("/", async (c) => {
  return c.json({ data: await ambilSemuaPerangkat() });
});

perangkatRoutes.post("/", async (c) => {
  const body = await bacaJson(c);
  return c.json({ data: await tambahPerangkat(angkaWajib(body.id_ruangan, "Ruangan")) }, 201);
});

perangkatRoutes.post("/:id/kunci", async (c) => {
  return c.json({ data: await gantiKunci(idDariPath(c, "Panel")) });
});

perangkatRoutes.delete("/:id", async (c) => {
  await hapusPerangkat(idDariPath(c, "Panel"));
  return c.json({ data: null });
});
