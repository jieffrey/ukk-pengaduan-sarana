import { Hono } from "hono";
import { inputSalah, teksWajib } from "../../lib/validasi";
import { rentangBulan } from "../../lib/waktu";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { susunDashboard, susunLaporan } from "./dashboard.service";

const PILIHAN_BULAN = ["3", "6"];

export const dashboardRoutes = new Hono<EnvSesi>();

dashboardRoutes.get("/", wajibLogin("admin"), async (c) => {
  const jumlahBulan = c.req.query("bulan_terakhir") || "6";
  if (!PILIHAN_BULAN.includes(jumlahBulan)) throw inputSalah("bulan_terakhir harus 3 atau 6");
  return c.json({ data: await susunDashboard(new Date(), Number(jumlahBulan)) });
});

dashboardRoutes.get("/laporan", wajibLogin("admin"), async (c) => {
  const bulan = teksWajib(c.req.query("bulan"), "Bulan", 7);
  const rentang = rentangBulan(bulan);
  if (!rentang) throw inputSalah("Bulan harus seperti 2026-12");
  return c.json({ data: await susunLaporan(bulan, rentang) });
});
