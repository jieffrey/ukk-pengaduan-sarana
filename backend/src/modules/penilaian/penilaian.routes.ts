import { Hono } from "hono";
import { bacaJson, idDariPath, inputSalah, teksOpsional } from "../../lib/validasi";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { nilaiAspirasi } from "./penilaian.service";

const PANJANG_ALASAN = 500;

export const penilaianRoutes = new Hono<EnvSesi>();

penilaianRoutes.post("/:id/penilaian", wajibLogin("siswa"), async (c) => {
  const idAspirasi = idDariPath(c, "Aspirasi");
  const { beres, alasan } = await bacaJson(c);
  if (typeof beres !== "boolean") throw inputSalah("Pilih dulu: sudah beres atau masih rusak");

  const teks = teksOpsional(alasan, "Alasan", PANJANG_ALASAN);
  return c.json({ data: await nilaiAspirasi(idAspirasi, c.get("sesi").id, beres, teks) });
});
