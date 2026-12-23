import { Hono } from "hono";
import { idDariPath } from "../../lib/validasi";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { ambilDetail } from "./histori.service";

export const historiRoutes = new Hono<EnvSesi>();

historiRoutes.get("/:id", wajibLogin("siswa", "admin"), async (c) => {
  return c.json({ data: await ambilDetail(c.get("sesi"), idDariPath(c, "Aspirasi")) });
});
