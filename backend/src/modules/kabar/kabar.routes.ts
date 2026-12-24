import { Hono } from "hono";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { tandaiDibaca } from "./kabar.repository";
import { susunKabar } from "./kabar.service";

export const kabarRoutes = new Hono<EnvSesi>();

kabarRoutes.get("/", wajibLogin("siswa"), async (c) => {
  return c.json(await susunKabar(c.get("sesi").id));
});

kabarRoutes.post("/dibaca", wajibLogin("siswa"), async (c) => {
  await tandaiDibaca(c.get("sesi").id);
  return c.json({ data: null });
});
