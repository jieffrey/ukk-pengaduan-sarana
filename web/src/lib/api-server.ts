import "server-only";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import type { Akun, Role } from "./tipe";

/** Halaman pertama tiap role setelah login. */
export const BERANDA: Record<Role, string> = { siswa: "/siswa", admin: "/admin" };

// Server Component tidak lewat rewrites, jadi backend dipanggil langsung dengan cookie pengguna.
async function panggil(path: string): Promise<Response | null> {
  const token = (await cookies()).get("token")?.value;
  if (!token) return null;
  return fetch(`${process.env.BACKEND_URL}/api/v1${path}`, {
    headers: { Cookie: `token=${token}` },
    cache: "no-store",
  });
}

async function panggilSebagaiPengguna(path: string): Promise<Response> {
  const res = await panggil(path);
  if (!res || res.status === 401) redirect("/login");
  if (res.status === 403) redirect("/");
  return res;
}

/**
 * Mengambil data dari backend untuk Server Component, atas nama pengguna yang login.
 * Input: path API, misalnya "/aspirasi/saya". Output: isi response.
 * Belum login diarahkan ke /login, salah role ke /, dan data yang tidak ada ke halaman 404.
 */
export async function ambil<T>(path: string): Promise<T> {
  const res = await panggilSebagaiPengguna(path);
  if (res.status === 404) notFound();
  if (!res.ok) throw new Error(`Backend membalas ${res.status} untuk ${path}`);
  return res.json() as Promise<T>;
}

/**
 * Sama seperti ambil, untuk path yang berisi masukan pengguna seperti filter di alamat halaman.
 * Output: isi response, atau { message } dari backend kalau masukannya salah.
 */
export async function ambilAtauPesan<T>(path: string): Promise<T | { message: string }> {
  const res = await panggilSebagaiPengguna(path);
  if (!res.ok && res.status !== 400) {
    throw new Error(`Backend membalas ${res.status} untuk ${path}`);
  }
  return res.json() as Promise<T | { message: string }>;
}

/**
 * Membaca akun yang sedang login. Hasilnya dipakai bersama selama satu request.
 * Output: data akun, atau null kalau belum login.
 */
export const ambilAkun = cache(async (): Promise<Akun | null> => {
  const res = await panggil("/auth/me");
  if (!res || res.status === 401) return null;
  if (!res.ok) throw new Error(`Backend membalas ${res.status} untuk /auth/me`);
  const { data } = (await res.json()) as { data: Akun };
  return data;
});

/**
 * Memastikan halaman hanya dibuka oleh role tertentu.
 * Input: role. Output: data akun. Selain itu diarahkan ke /login atau ke beranda role-nya.
 */
export async function wajibRole<R extends Role>(role: R): Promise<Extract<Akun, { role: R }>> {
  const akun = await ambilAkun();
  if (!akun) redirect("/login");
  if (akun.role !== role) redirect(BERANDA[akun.role]);
  return akun as Extract<Akun, { role: R }>;
}
