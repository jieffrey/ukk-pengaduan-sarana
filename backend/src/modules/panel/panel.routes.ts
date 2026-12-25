import { Hono } from "hono";
import { bacaJson, inputSalah, kartuWajib } from "../../lib/validasi";
import { type EnvAlat, wajibAlat } from "../../middleware/wajib-alat";
import { NAMA_KATEGORI } from "../tebakan/tebakan.service";
import { kenaliKartu, laporDariPanel, statusPanel } from "./panel.service";

/** Endpoint yang dipanggil panel di ruangan. Ruangannya selalu diambil dari kunci alatnya. */
export const panelRoutes = new Hono<EnvAlat>();

panelRoutes.use(wajibAlat);

// Nama barang yang dikirim alat sama dengan nama kelas di server ML.
function bacaBarang(nilai: unknown): string {
  const pasangan = Object.entries(NAMA_KATEGORI).find(([barang]) => barang === nilai);
  if (!pasangan) {
    throw inputSalah(`Barang harus salah satu dari ${Object.keys(NAMA_KATEGORI).join(", ")}`);
  }
  return pasangan[1];
}

panelRoutes.get("/", async (c) => {
  return c.json({ data: await statusPanel(c.get("alat")) });
});

panelRoutes.post("/kartu", async (c) => {
  const body = await bacaJson(c);
  const { nama } = await kenaliKartu(c.get("alat"), kartuWajib(body.uid));
  return c.json({ data: { nama } });
});

panelRoutes.post("/laporan", async (c) => {
  const body = await bacaJson(c);
  const uid = kartuWajib(body.uid);
  const data = await laporDariPanel(c.get("alat"), uid, bacaBarang(body.barang));
  return c.json({ data }, data.hasil === "dilaporkan" ? 201 : 200);
});
