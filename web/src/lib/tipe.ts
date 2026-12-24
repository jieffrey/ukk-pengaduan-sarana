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

export type DetailAspirasi = Aspirasi & {
  histori: Histori[];
  /** Banyaknya laporan yang sama dalam 6 bulan. Hanya dikirim ke admin. */
  jumlah_berulang?: number;
};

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

/** Ruangan beserta keadaannya. `status` kosong berarti tidak ada laporan aktif. */
export type RuanganDenah = Ruangan & {
  status: Exclude<Status, "Selesai"> | null;
  jumlah_aktif: number;
  hari_terlama: number | null;
};

export type Gedung<R extends Ruangan = Ruangan> = {
  id_gedung: number;
  nama: string;
  ruangan: R[];
};

/** `uid_kartu` kosong berarti siswanya belum punya kartu untuk panel. */
export type Siswa = { nis: string; nama: string; kelas: string; uid_kartu: string | null };

/** Panel lapor di sebuah ruangan. */
export type Perangkat = {
  id_perangkat: number;
  id_ruangan: number;
  nama_ruangan: string;
  lokasi: string;
  /** Aktif dalam 30 detik terakhir, dihitung backend. */
  tersambung: boolean;
  terakhir_aktif: string | null;
  /** Kartu terakhir yang ditempelkan tapi belum terdaftar, beserta waktunya. */
  kartu_asing: string | null;
  kartu_asing_pada: string | null;
};

type JumlahKategori = { id_kategori: number; ket_kategori: string; jumlah: number };

export type Dashboard = {
  /** Bulan berjalan, berformat YYYY-MM. */
  bulan: string;
  menunggu: number;
  proses: number;
  menunggu_terlama: {
    id_aspirasi: number;
    nama_ruangan: string | null;
    lokasi: string;
    hari: number;
  } | null;
  selesai_minggu_ini: number;
  masuk_bulan_ini: number;
  selesai_bulan_ini: number;
  /** Kosong kalau belum ada yang selesai di bulan itu. */
  rata_rata_hari: { bulan_ini: number | null; bulan_lalu: number | null };
  per_bulan: { bulan: string; masuk: number; selesai: number }[];
  per_kategori: JumlahKategori[];
  ruangan_tersering: { id_ruangan: number; nama: string; jumlah: number }[];
  terbaru: Aspirasi[];
};

/** Aspirasi siswa lain. Data pelapornya tidak pernah dikirim. */
export type AspirasiSekitar = Pick<
  Aspirasi,
  | "id_aspirasi"
  | "id_ruangan"
  | "nama_ruangan"
  | "label_ruangan"
  | "lokasi"
  | "id_kategori"
  | "ket_kategori"
  | "ket"
  | "dibuat_pada"
  | "jumlah_dukungan"
> & { status: Exclude<Status, "Selesai">; sudah_ikut: boolean };

/** Perubahan dari admin. `catatan` selalu kosong untuk aspirasi yang hanya didukung. */
export type Kabar = {
  id_histori: number;
  id_aspirasi: number;
  milik_sendiri: boolean;
  ket_kategori: string;
  nama_ruangan: string | null;
  label_ruangan: string | null;
  lokasi: string;
  status: Status;
  /** Bernilai false untuk catatan progres. */
  status_berubah: boolean;
  catatan: string | null;
  dibuat_pada: string;
  belum_dibaca: boolean;
};

export type DaftarKabar = { data: Kabar[]; meta: { belum_dibaca: number } };

/** Laporan satu bulan untuk dicetak. */
export type Laporan = {
  bulan: string;
  masuk: number;
  selesai: number;
  rata_rata_hari: number | null;
  per_status: { status: Status; jumlah: number }[];
  per_kategori: JumlahKategori[];
  aspirasi: Aspirasi[];
};
