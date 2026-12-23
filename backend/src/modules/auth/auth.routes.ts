import { type Context, Hono } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import { buatToken, UMUR_TOKEN_DETIK } from "../../lib/token";
import { bacaJson, passwordWajib, teksWajib } from "../../lib/validasi";
import { type EnvSesi, NAMA_COOKIE, wajibLogin } from "../../middleware/wajib-login";
import { type Akun, ambilAkun, loginAdmin, loginSiswa } from "./auth.service";

export const authRoutes = new Hono<EnvSesi>();

async function simpanSesi(c: Context, akun: Akun): Promise<void> {
  const id = akun.role === "siswa" ? akun.nis : String(akun.id_admin);
  const token = await buatToken({ role: akun.role, id });
  // `secure` tidak dipakai karena aplikasi berjalan di http://localhost.
  setCookie(c, NAMA_COOKIE, token, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    maxAge: UMUR_TOKEN_DETIK,
  });
}

authRoutes.post("/login/siswa", async (c) => {
  const body = await bacaJson(c);
  const nis = teksWajib(body.nis, "NIS", 10);
  const akun = await loginSiswa(nis, passwordWajib(body.password));
  await simpanSesi(c, akun);
  return c.json({ data: akun });
});

authRoutes.post("/login/admin", async (c) => {
  const body = await bacaJson(c);
  const username = teksWajib(body.username, "Username", 50);
  const akun = await loginAdmin(username, passwordWajib(body.password));
  await simpanSesi(c, akun);
  return c.json({ data: akun });
});

authRoutes.post("/logout", (c) => {
  deleteCookie(c, NAMA_COOKIE, { path: "/" });
  return c.json({ data: null });
});

authRoutes.get("/me", wajibLogin("siswa", "admin"), async (c) => {
  return c.json({ data: await ambilAkun(c.get("sesi")) });
});
