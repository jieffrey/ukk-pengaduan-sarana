// Bentuk data dari backend, sama dengan web/src/lib/tipe.ts. Lihat docs/api.md.

export type Siswa = { nis: string; nama: string; kelas: string };

export type Status = "Menunggu" | "Proses" | "Selesai";

export type Aspirasi = {
  id_aspirasi: number;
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
  diperbarui_pada: string;
  dinilai_beres_pada: string | null;
  jumlah_dukungan: number;
};

export type Histori = {
  id_histori: number;
  status: Status;
  catatan: string | null;
  /** Kosong kalau perubahannya dibuat siswa. */
  nama_admin: string | null;
  dibuat_pada: string;
};

export type DetailAspirasi = Aspirasi & { histori: Histori[] };

export type DaftarAspirasi = {
  data: Aspirasi[];
  meta: { total: number; halaman: number; per_halaman: number };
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
