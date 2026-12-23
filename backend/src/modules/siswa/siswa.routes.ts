import { Hono } from "hono";
import { bacaJson, inputSalah, passwordWajib, teksWajib } from "../../lib/validasi";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { ambilSemuaSiswa } from "./siswa.repository";
import { hapusSiswa, tambahSiswa, ubahSiswa } from "./siswa.service";

const PASSWORD_MINIMAL = 8;

export const siswaRoutes = new Hono<EnvSesi>();

siswaRoutes.use(wajibLogin("admin"));

siswaRoutes.get("/", async (c) => {
  const cari = (c.req.query("cari") ?? "").trim();
  return c.json({ data: await ambilSemuaSiswa(cari) });
});

siswaRoutes.post("/", async (c) => {
  const body = await bacaJson(c);
  const nis = teksWajib(body.nis, "NIS", 10);
  if (!/^[0-9]+$/.test(nis)) throw inputSalah("NIS hanya boleh berisi angka");

  const siswa = {
    nis,
    nama: teksWajib(body.nama, "Nama", 100),
    kelas: teksWajib(body.kelas, "Kelas", 10),
  };
  const password = passwordWajib(body.password, PASSWORD_MINIMAL);
  return c.json({ data: await tambahSiswa(siswa, password) }, 201);
});

siswaRoutes.put("/:nis", async (c) => {
  const body = await bacaJson(c);
  const siswa = {
    nis: c.req.param("nis"),
    nama: teksWajib(body.nama, "Nama", 100),
    kelas: teksWajib(body.kelas, "Kelas", 10),
  };
  // Password kosong berarti tidak diganti.
  const password = body.password ? passwordWajib(body.password, PASSWORD_MINIMAL) : null;
  return c.json({ data: await ubahSiswa(siswa, password) });
});

siswaRoutes.delete("/:nis", async (c) => {
  await hapusSiswa(c.req.param("nis"));
  return c.json({ data: null });
});
