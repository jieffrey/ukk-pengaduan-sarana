// Data awal gedung dan ruangan SMKS Taruna Bhakti. Admin bisa mengubahnya di halaman Ruangan.
// null = lorong. Teks angka seperti "4" disimpan sebagai nama "Ruang 4" dengan label "4".
// Yang sudah dipastikan: letak tiap sisi, jumlah lantai Gedung 1, Ruang 20-23 dan Lab RPL di lantai 3.
// Nomor kelas lain dan isi Gedung 2 masih perlu dicek di sekolah.

type Petak = string | [nama: string, label: string] | null;
type SisiDemo = "atas" | "kanan" | "bawah" | "kiri" | "tengah" | "luar";
type LantaiDemo = Partial<Record<SisiDemo, Petak[]>>;

export const GEDUNG_DEMO: { nama: string; lantai: Record<number, LantaiDemo> }[] = [
  {
    nama: "Gedung 1",
    lantai: {
      1: {
        atas: [["Ruang TU", "TU"], null, ["Ruang Guru", "Guru"], ["Perpustakaan", "Perpus"]],
        kiri: [["Kantin", "Kantin"]],
        kanan: [["Toilet", "Toilet"], null],
        bawah: ["1", "2", "3", "4"],
        tengah: [["Lapangan", "Lapangan"]],
        luar: [["Musholla", "Musholla"]],
      },
      2: {
        atas: [
          "9",
          "10",
          ["Lab Network", "Network"],
          ["Ruang Server", "Server"],
          ["Ruang Guru 2", "Guru 2"],
        ],
        kiri: [["Gudang", "Gudang"]],
        bawah: ["5", "6", "7", "8"],
      },
      3: {
        atas: ["20", "21", "22", "23", ["Lab RPL", "Lab RPL"]],
        bawah: ["11", "12", "13", "14"],
      },
      4: {
        kanan: ["24", "25", "26", "27"],
        bawah: ["15", "16", "18", ["Lab TEI", "TEI"]],
      },
    },
  },
  {
    nama: "Gedung 2",
    lantai: {
      1: {
        atas: [
          ["Studio", "Studio"],
          ["Ruang Kesiswaan", "Kesiswaan"],
          null,
          ["Ruang Guru Gedung 2", "Guru"],
        ],
        kiri: [["RPS", "RPS"]],
        kanan: [["Ruang belum bernama", "Ruang ?"]],
        bawah: [null, ["Pos Satpam", "Satpam"], null, null],
        tengah: [["Halaman", "Halaman"]],
        luar: [["Parkir", "Parkir"]],
      },
    },
  },
];

/** Tempat terbuka digambar rata dengan tanah, bukan balok. */
export const RUANGAN_DATAR = ["Lapangan", "Halaman", "Parkir"];

/** Lokasi aspirasi demo versi lama, dipetakan ke nama ruangan yang baru. */
export const LOKASI_LAMA: Record<string, string> = {
  "Kelas XII RPL 1": "Ruang 18",
  "Kelas XII RPL 2": "Ruang 13",
  "Kelas XI TKJ 1": "Ruang 8",
  "Kelas XI TKJ 2": "Ruang 4",
  "Kelas X RPL 1": "Ruang 7",
  "Lab RPL 1": "Lab RPL",
  "Lab TKJ": "Lab Network",
  "Toilet lantai 2": "Toilet",
  Perpustakaan: "Perpustakaan",
  Aula: "Ruang 9",
};
