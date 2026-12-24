import { app } from "../src/app";
import { sql } from "../src/db/client";
import { buatToken, type Role } from "../src/lib/token";
import { NAMA_COOKIE } from "../src/middleware/wajib-login";

// Tabel yang menunjuk ke tabel lain ditulis lebih dulu, supaya bisa dihapus berurutan.
const TABEL_DATA = [
  "dukungan",
  "histori_aspirasi",
  "aspirasi",
  "input_aspirasi",
  "ruangan",
  "gedung",
  "kategori",
  "siswa",
  "admin",
];

/** Mengosongkan semua tabel data. Menolak jalan di database yang namanya tidak berakhiran _test. */
export async function kosongkanDatabase(): Promise<void> {
  const [baris] = await sql<{ nama: string }[]>`SELECT current_database() AS nama`;
  if (!baris?.nama.endsWith("_test")) {
    throw new Error(`Ditolak mengosongkan database "${baris?.nama}"`);
  }
  // DELETE jauh lebih cepat daripada TRUNCATE untuk tabel yang isinya sedikit.
  for (const tabel of TABEL_DATA) await sql`DELETE FROM ${sql(tabel)}`;
  // Semua id dimulai lagi dari 1.
  await sql`SELECT setval(seqrelid, 1, false) FROM pg_sequence`;
}

export const PASSWORD_TES = "rahasia123";
// Dihitung sekali karena hash password sengaja lambat.
const HASH_TES = await Bun.password.hash(PASSWORD_TES);

/** Mengisi 1 admin (id 1) dan 2 siswa (NIS 0011 dan 0022) dengan password PASSWORD_TES. */
export async function isiAkunTes(): Promise<void> {
  await kosongkanDatabase();
  await sql`
    INSERT INTO admin (username, nama, password) VALUES ('petugas', 'Petugas Tes', ${HASH_TES})
  `;
  await sql`
    INSERT INTO siswa (nis, nama, kelas, password)
    VALUES ('0011', 'Ani', 'X RPL', ${HASH_TES}), ('0022', 'Budi', 'XI TKJ', ${HASH_TES})
  `;
}

/** Membuat header Cookie untuk pengguna yang sudah login. */
export async function cookieLogin(role: Role, id: string): Promise<string> {
  return `${NAMA_COOKIE}=${await buatToken({ role, id })}`;
}

type Opsi = { cookie?: string; json?: unknown; form?: FormData };

/** Memanggil API tanpa membuka port. Output: status, body JSON, dan header. */
export async function panggil(method: string, path: string, opsi: Opsi = {}) {
  const headers = new Headers();
  if (opsi.cookie) headers.set("Cookie", opsi.cookie);
  if (opsi.json !== undefined) headers.set("Content-Type", "application/json");
  const body = opsi.form ?? (opsi.json !== undefined ? JSON.stringify(opsi.json) : undefined);

  const res = await app.request(`/api/v1${path}`, { method, headers, body });
  // biome-ignore lint/suspicious/noExplicitAny: isi response diperiksa langsung oleh tiap test.
  const isi: any = await res.json();
  return { status: res.status, isi, headers: res.headers };
}

/** Menjalankan sebuah aksi saat penyimpanan histori_aspirasi sengaja dibuat gagal. */
export async function denganHistoriGagal(aksi: () => Promise<void>): Promise<void> {
  await sql`
    CREATE FUNCTION tes_gagal() RETURNS trigger LANGUAGE plpgsql
    AS $$ BEGIN RAISE EXCEPTION 'sengaja digagalkan test'; END $$
  `;
  await sql`
    CREATE TRIGGER tes_gagal BEFORE INSERT ON histori_aspirasi EXECUTE FUNCTION tes_gagal()
  `;
  try {
    await aksi();
  } finally {
    await sql`DROP FUNCTION tes_gagal CASCADE`;
  }
}
