// Bentuk data dari backend. Lihat docs/api.md.

export type Role = "siswa" | "admin";

export type Akun =
  | { role: "siswa"; nis: string; nama: string; kelas: string }
  | { role: "admin"; id_admin: number; username: string; nama: string };

export type Kategori = { id_kategori: number; ket_kategori: string };

export type Status = "Menunggu" | "Proses" | "Selesai";

export type Aspirasi = {
  id_aspirasi: number;
  nis: string;
  nama_siswa: string;
  kelas: string;
  id_kategori: number;
  ket_kategori: string;
  lokasi: string;
  ket: string;
  ada_foto: boolean;
  dibuat_pada: string;
  status: Status;
  feedback: string | null;
  diperbarui_pada: string;
};

export type Histori = {
  id_histori: number;
  status: Status;
  catatan: string | null;
  nama_admin: string | null;
  dibuat_pada: string;
};

export type DetailAspirasi = Aspirasi & { histori: Histori[] };

export type DaftarAspirasi = {
  data: Aspirasi[];
  meta: { total: number; halaman: number; per_halaman: number };
};

export type Siswa = { nis: string; nama: string; kelas: string };
