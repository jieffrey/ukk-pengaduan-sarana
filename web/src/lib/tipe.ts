// Bentuk data dari backend. Lihat docs/api.md.

export type Role = "siswa" | "admin";

export type Akun =
  | { role: "siswa"; nis: string; nama: string; kelas: string }
  | { role: "admin"; id_admin: number; username: string; nama: string };
