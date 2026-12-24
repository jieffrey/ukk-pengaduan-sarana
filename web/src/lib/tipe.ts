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
  /** Tiga isian tentang ruangan kosong di aspirasi lama yang belum punya ruangan. */
  id_ruangan: number | null;
  nama_ruangan: string | null;
  label_ruangan: string | null;
  lokasi: string;
  ket: string;
  ada_foto: boolean;
  dibuat_pada: string;
  status: Status;
  feedback: string | null;
  diperbarui_pada: string;
  dinilai_beres_pada: string | null;
  jumlah_dukungan: number;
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

export type Sisi = "atas" | "kanan" | "bawah" | "kiri" | "tengah" | "luar";

/** Satu petak di denah. `nama` dan `label` kosong berarti lorong. */
export type Ruangan = {
  id_ruangan: number;
  lantai: number;
  sisi: Sisi;
  urutan: number;
  nama: string | null;
  label: string | null;
  datar: boolean;
};

export type Gedung<R extends Ruangan = Ruangan> = {
  id_gedung: number;
  nama: string;
  ruangan: R[];
};

export type Siswa = { nis: string; nama: string; kelas: string };

export type Dashboard = {
  /** Bulan yang dihitung, berformat YYYY-MM. */
  bulan: string;
  per_status: { status: Status; jumlah: number }[];
  per_kategori: { id_kategori: number; ket_kategori: string; jumlah: number }[];
  menunggu_terlama: Pick<
    Aspirasi,
    "id_aspirasi" | "lokasi" | "ket_kategori" | "nama_siswa" | "dibuat_pada"
  >[];
};
