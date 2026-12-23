import { HTTPException } from "hono/http-exception";
import type { Sesi } from "../../lib/token";
import {
  type Admin,
  ambilAdmin,
  ambilSiswa,
  cariAdminUntukLogin,
  cariSiswaUntukLogin,
  type Siswa,
} from "./auth.repository";

export type Akun = ({ role: "siswa" } & Siswa) | ({ role: "admin" } & Admin);

// Dipakai saat akun tidak ada, supaya lama prosesnya sama dengan password salah.
// Tanpa ini, akun yang terdaftar bisa ditebak dari kecepatan responsenya.
const HASH_PENGGANTI = await Bun.password.hash(crypto.randomUUID());

async function passwordCocok(password: string, hash: string | undefined): Promise<boolean> {
  const cocok = await Bun.password.verify(password, hash ?? HASH_PENGGANTI);
  return cocok && hash !== undefined;
}

/**
 * Memeriksa login siswa.
 * Input: NIS dan password. Output: data akun tanpa password. Gagal: 401.
 */
export async function loginSiswa(nis: string, password: string): Promise<Akun> {
  const siswa = await cariSiswaUntukLogin(nis);
  if (!(await passwordCocok(password, siswa?.password)) || !siswa) {
    throw new HTTPException(401, { message: "NIS atau password salah" });
  }
  return { role: "siswa", nis: siswa.nis, nama: siswa.nama, kelas: siswa.kelas };
}

/**
 * Memeriksa login admin.
 * Input: username dan password. Output: data akun tanpa password. Gagal: 401.
 */
export async function loginAdmin(username: string, password: string): Promise<Akun> {
  const admin = await cariAdminUntukLogin(username);
  if (!(await passwordCocok(password, admin?.password)) || !admin) {
    throw new HTTPException(401, { message: "Username atau password salah" });
  }
  return { role: "admin", id_admin: admin.id_admin, username: admin.username, nama: admin.nama };
}

/**
 * Mengambil data terbaru dari akun yang sedang login.
 * Input: sesi. Output: data akun. Gagal: 401 kalau akunnya sudah dihapus.
 */
export async function ambilAkun(sesi: Sesi): Promise<Akun> {
  if (sesi.role === "siswa") {
    const siswa = await ambilSiswa(sesi.id);
    if (siswa) return { role: "siswa", ...siswa };
  } else {
    const admin = await ambilAdmin(Number(sesi.id));
    if (admin) return { role: "admin", ...admin };
  }
  throw new HTTPException(401, { message: "Akun sudah tidak terdaftar" });
}
