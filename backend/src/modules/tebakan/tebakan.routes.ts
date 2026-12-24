import { Hono } from "hono";
import { bacaForm, inputSalah } from "../../lib/validasi";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { bacaFoto, batasiUkuranFoto } from "../aspirasi/foto";
import { tebakKategori } from "./tebakan.service";

export const tebakanRoutes = new Hono<EnvSesi>();

tebakanRoutes.post("/", wajibLogin("siswa"), batasiUkuranFoto, async (c) => {
  const foto = bacaFoto((await bacaForm(c)).foto);
  if (!foto) throw inputSalah("Foto wajib diisi");
  return c.json({ data: await tebakKategori(foto) });
});
