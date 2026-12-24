import { Hono } from "hono";
import { angkaWajib, bacaHalaman, idDariPath } from "../../lib/validasi";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { cariSekitar } from "./dukungan.repository";
import { aturDukungan } from "./dukungan.service";

export const dukunganRoutes = new Hono<EnvSesi>();

dukunganRoutes.get("/sekitar", wajibLogin("siswa"), async (c) => {
  const ruangan = c.req.query("id_ruangan");
  const idRuangan = ruangan ? angkaWajib(ruangan, "Ruangan") : undefined;
  const { halaman, perHalaman } = bacaHalaman(c);
  const { baris, total } = await cariSekitar(c.get("sesi").id, idRuangan, halaman, perHalaman);
  return c.json({ data: baris, meta: { total, halaman, per_halaman: perHalaman } });
});

dukunganRoutes.put("/:id/dukungan", wajibLogin("siswa"), async (c) => {
  return c.json({ data: await aturDukungan(idDariPath(c, "Aspirasi"), c.get("sesi").id, true) });
});

dukunganRoutes.delete("/:id/dukungan", wajibLogin("siswa"), async (c) => {
  return c.json({ data: await aturDukungan(idDariPath(c, "Aspirasi"), c.get("sesi").id, false) });
});
