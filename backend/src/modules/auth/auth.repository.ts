import { sql } from "../../db/client";

export type Siswa = { nis: string; nama: string; kelas: string };
export type Admin = { id_admin: number; username: string; nama: string };

/**
 * Mencari siswa beserta hash password, khusus untuk login.
 * Input: NIS. Output: data siswa, atau undefined kalau tidak ada.
 */
export async function cariSiswaUntukLogin(nis: string) {
  const [siswa] = await sql<(Siswa & { password: string })[]>`
    SELECT nis, nama, kelas, password FROM siswa WHERE nis = ${nis}
  `;
  return siswa;
}

/**
 * Mencari admin beserta hash password, khusus untuk login.
 * Input: username. Output: data admin, atau undefined kalau tidak ada.
 */
export async function cariAdminUntukLogin(username: string) {
  const [admin] = await sql<(Admin & { password: string })[]>`
    SELECT id_admin, username, nama, password FROM admin WHERE username = ${username}
  `;
  return admin;
}

/**
 * Mengambil data siswa tanpa password.
 * Input: NIS. Output: data siswa, atau undefined kalau tidak ada.
 */
export async function ambilSiswa(nis: string) {
  const [siswa] = await sql<Siswa[]>`SELECT nis, nama, kelas FROM siswa WHERE nis = ${nis}`;
  return siswa;
}

/**
 * Mengambil data admin tanpa password.
 * Input: id admin. Output: data admin, atau undefined kalau tidak ada.
 */
export async function ambilAdmin(idAdmin: number) {
  const [admin] = await sql<Admin[]>`
    SELECT id_admin, username, nama FROM admin WHERE id_admin = ${idAdmin}
  `;
  return admin;
}
