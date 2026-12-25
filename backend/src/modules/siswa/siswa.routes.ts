import { type Context, Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import {
  bacaJson,
  inputSalah,
  kartuOpsional,
  passwordWajib,
  teksOpsional,
  teksWajib,
} from "../../lib/validasi";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { ambilSemuaSiswa } from "./siswa.repository";
import { hapusSiswa, tambahSiswa, ubahSiswa } from "./siswa.service";

const PASSWORD_MINIMAL = 8;
const POLA_NIS = /^[0-9]{1,10}$/;

export const siswaRoutes = new Hono<EnvSesi>();

siswaRoutes.use(wajibLogin("admin"));

function nisDariPath(c: Context): string {
  const nis = c.req.param("nis") ?? "";
  if (!POLA_NIS.test(nis)) throw new HTTPException(404, { message: "Siswa tidak ditemukan" });
  return nis;
}

siswaRoutes.get("/", async (c) => {
  const cari = teksOpsional(c.req.query("cari"), "Kata pencarian", 100);
  return c.json({ data: await ambilSemuaSiswa(cari) });
});

siswaRoutes.post("/", async (c) => {
  const body = await bacaJson(c);
  const nis = teksWajib(body.nis, "NIS", 10);
  if (!POLA_NIS.test(nis)) throw inputSalah("NIS hanya boleh berisi angka");

  const siswa = {
    nis,
    nama: teksWajib(body.nama, "Nama", 100),
    kelas: teksWajib(body.kelas, "Kelas", 10),
    uid_kartu: kartuOpsional(body.uid_kartu),
  };
  const password = passwordWajib(body.password, PASSWORD_MINIMAL);
  return c.json({ data: await tambahSiswa(siswa, password) }, 201);
});

siswaRoutes.put("/:nis", async (c) => {
  const body = await bacaJson(c);
  const siswa = {
    nis: nisDariPath(c),
    nama: teksWajib(body.nama, "Nama", 100),
    kelas: teksWajib(body.kelas, "Kelas", 10),
    uid_kartu: kartuOpsional(body.uid_kartu),
  };
  // Password kosong berarti tidak diganti.
  const password = body.password ? passwordWajib(body.password, PASSWORD_MINIMAL) : null;
  return c.json({ data: await ubahSiswa(siswa, password) });
});

siswaRoutes.delete("/:nis", async (c) => {
  await hapusSiswa(nisDariPath(c));
  return c.json({ data: null });
});
