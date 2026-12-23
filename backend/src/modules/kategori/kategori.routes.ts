import { Hono } from "hono";
import { bacaJson, idDariPath, teksWajib } from "../../lib/validasi";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { ambilSemuaKategori } from "./kategori.repository";
import { hapusKategori, tambahKategori, ubahKategori } from "./kategori.service";

export const kategoriRoutes = new Hono<EnvSesi>();

// Siswa butuh daftar kategori untuk form aspirasi.
kategoriRoutes.get("/", wajibLogin("siswa", "admin"), async (c) => {
  return c.json({ data: await ambilSemuaKategori() });
});

kategoriRoutes.post("/", wajibLogin("admin"), async (c) => {
  const body = await bacaJson(c);
  const kategori = await tambahKategori(teksWajib(body.ket_kategori, "Nama kategori", 30));
  return c.json({ data: kategori }, 201);
});

kategoriRoutes.put("/:id", wajibLogin("admin"), async (c) => {
  const id = idDariPath(c, "Kategori");
  const body = await bacaJson(c);
  const kategori = await ubahKategori(id, teksWajib(body.ket_kategori, "Nama kategori", 30));
  return c.json({ data: kategori });
});

kategoriRoutes.delete("/:id", wajibLogin("admin"), async (c) => {
  await hapusKategori(idDariPath(c, "Kategori"));
  return c.json({ data: null });
});
