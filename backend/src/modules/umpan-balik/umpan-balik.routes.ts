import { Hono } from "hono";
import { bacaJson, idDariPath, inputSalah, teksOpsional, teksWajib } from "../../lib/validasi";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { DAFTAR_STATUS } from "../aspirasi/aspirasi.repository";
import { tambahProgres, ubahStatus } from "./umpan-balik.service";

const PANJANG_CATATAN = 1000;

export const umpanBalikRoutes = new Hono<EnvSesi>();

umpanBalikRoutes.patch("/:id/status", wajibLogin("admin"), async (c) => {
  const idAspirasi = idDariPath(c, "Aspirasi");
  const body = await bacaJson(c);
  const status = DAFTAR_STATUS.find((nama) => nama === body.status);
  if (!status) throw inputSalah(`Status harus salah satu dari ${DAFTAR_STATUS.join(", ")}`);

  const umpanBalik = teksOpsional(body.feedback, "Umpan balik", PANJANG_CATATAN);
  const idAdmin = Number(c.get("sesi").id);
  return c.json({ data: await ubahStatus(idAspirasi, idAdmin, status, umpanBalik) });
});

umpanBalikRoutes.post("/:id/progres", wajibLogin("admin"), async (c) => {
  const idAspirasi = idDariPath(c, "Aspirasi");
  const body = await bacaJson(c);
  const catatan = teksWajib(body.catatan, "Catatan progres", PANJANG_CATATAN);
  const idAdmin = Number(c.get("sesi").id);
  return c.json({ data: await tambahProgres(idAspirasi, idAdmin, catatan) }, 201);
});
