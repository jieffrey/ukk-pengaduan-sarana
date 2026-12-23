import type { Sql } from "postgres";
import { tanggalWib } from "../lib/waktu";
import { sql } from "./client";

const ADMIN_DEMO = { username: "admin", nama: "Petugas Sarana", password: "admin123" };

const SISWA_DEMO = [
  { nis: "0051234501", nama: "Adi Pratama", kelas: "XII RPL 1", password: "siswa123" },
  { nis: "0051234502", nama: "Bunga Lestari", kelas: "XII RPL 2", password: "siswa123" },
  { nis: "0051234503", nama: "Cahyo Nugroho", kelas: "XI TKJ 1", password: "siswa123" },
  { nis: "0051234504", nama: "Dewi Anggraini", kelas: "XI TKJ 2", password: "siswa123" },
  { nis: "0051234505", nama: "Eka Saputra", kelas: "X RPL 1", password: "siswa123" },
];

const KATEGORI_DEMO = ["AC", "Lampu", "Proyektor", "Meja/Kursi", "Lainnya"];

type Status = "Menunggu" | "Proses" | "Selesai";
type Bulan = "lalu" | "ini";

// posisi: letak hari dalam bulan itu, 0 untuk hari pertama dan 1 untuk hari terakhir.
type Langkah = { status: Status; posisi: number; jam: number; catatan?: string };

type AspirasiDemo = {
  nis: string;
  kategori: string;
  lokasi: string;
  ket: string;
  bulan: Bulan;
  langkah: [Langkah, ...Langkah[]];
};

const ASPIRASI_DEMO: AspirasiDemo[] = [
  {
    nis: "0051234501",
    kategori: "AC",
    lokasi: "Kelas XII RPL 1",
    ket: "AC meneteskan air ke meja baris depan.",
    bulan: "lalu",
    langkah: [
      { status: "Menunggu", posisi: 0.1, jam: 8 },
      { status: "Proses", posisi: 0.15, jam: 10, catatan: "Teknisi AC dijadwalkan besok." },
      { status: "Proses", posisi: 0.2, jam: 13, catatan: "Saluran pembuangan sudah dibersihkan." },
      { status: "Selesai", posisi: 0.25, jam: 14, catatan: "AC sudah tidak menetes." },
    ],
  },
  {
    nis: "0051234502",
    kategori: "Lampu",
    lokasi: "Lab RPL 1",
    ket: "Dua lampu di baris belakang mati.",
    bulan: "lalu",
    langkah: [
      { status: "Menunggu", posisi: 0.2, jam: 9 },
      { status: "Selesai", posisi: 0.25, jam: 11, catatan: "Dua lampu sudah diganti." },
    ],
  },
  {
    nis: "0051234503",
    kategori: "Proyektor",
    lokasi: "Kelas XI TKJ 1",
    ket: "Gambar proyektor berbayang dan warnanya kuning.",
    bulan: "lalu",
    langkah: [
      { status: "Menunggu", posisi: 0.35, jam: 7 },
      { status: "Proses", posisi: 0.4, jam: 9, catatan: "Proyektor dibawa ke tempat servis." },
      { status: "Proses", posisi: 0.7, jam: 10, catatan: "Menunggu suku cadang lensa." },
    ],
  },
  {
    nis: "0051234504",
    kategori: "AC",
    lokasi: "Kelas XI TKJ 2",
    ket: "AC menyala tapi tidak dingin.",
    bulan: "lalu",
    langkah: [{ status: "Menunggu", posisi: 0.45, jam: 9 }],
  },
  {
    nis: "0051234505",
    kategori: "Meja/Kursi",
    lokasi: "Kelas X RPL 1",
    ket: "Tiga kursi patah di bagian sandaran.",
    bulan: "lalu",
    langkah: [
      { status: "Menunggu", posisi: 0.55, jam: 10 },
      { status: "Proses", posisi: 0.6, jam: 8, catatan: "Kursi pengganti diambil dari gudang." },
      { status: "Selesai", posisi: 0.65, jam: 9, catatan: "Tiga kursi sudah diganti." },
    ],
  },
  {
    nis: "0051234501",
    kategori: "Lainnya",
    lokasi: "Toilet lantai 2",
    ket: "Keran wastafel tidak bisa ditutup rapat.",
    bulan: "lalu",
    langkah: [
      { status: "Menunggu", posisi: 0.75, jam: 12 },
      { status: "Selesai", posisi: 0.8, jam: 10, catatan: "Keran sudah diganti." },
    ],
  },
  {
    nis: "0051234502",
    kategori: "Lainnya",
    lokasi: "Perpustakaan",
    ket: "Stopkontak dekat meja baca tidak ada listriknya.",
    bulan: "lalu",
    langkah: [{ status: "Menunggu", posisi: 0.9, jam: 13 }],
  },
  {
    nis: "0051234503",
    kategori: "Lampu",
    lokasi: "Koridor lantai 1",
    ket: "Lampu koridor berkedip terus.",
    bulan: "ini",
    langkah: [
      { status: "Menunggu", posisi: 0.05, jam: 7 },
      { status: "Proses", posisi: 0.1, jam: 9, catatan: "Teknisi memeriksa jalur kabel." },
      { status: "Selesai", posisi: 0.2, jam: 14, catatan: "Fitting lampu sudah diganti." },
    ],
  },
  {
    nis: "0051234504",
    kategori: "Proyektor",
    lokasi: "Lab TKJ",
    ket: "Proyektor tidak terdeteksi lewat kabel HDMI.",
    bulan: "ini",
    langkah: [
      { status: "Menunggu", posisi: 0.15, jam: 8 },
      { status: "Selesai", posisi: 0.25, jam: 10, catatan: "Kabel HDMI sudah diganti." },
    ],
  },
  {
    nis: "0051234505",
    kategori: "Meja/Kursi",
    lokasi: "Kelas X RPL 1",
    ket: "Kaki meja guru goyang.",
    bulan: "ini",
    langkah: [
      { status: "Menunggu", posisi: 0.3, jam: 9 },
      { status: "Proses", posisi: 0.4, jam: 11, catatan: "Meja akan dilas hari Jumat." },
    ],
  },
  {
    nis: "0051234501",
    kategori: "AC",
    lokasi: "Lab RPL 1",
    ket: "Remote AC hilang, suhu tidak bisa diatur.",
    bulan: "ini",
    langkah: [
      { status: "Menunggu", posisi: 0.45, jam: 8 },
      { status: "Proses", posisi: 0.5, jam: 10, catatan: "Remote pengganti sudah dipesan." },
      { status: "Proses", posisi: 0.7, jam: 9, catatan: "Remote dikirim dari toko." },
    ],
  },
  {
    nis: "0051234502",
    kategori: "Lampu",
    lokasi: "Kelas XII RPL 2",
    ket: "Lampu dekat papan tulis redup.",
    bulan: "ini",
    langkah: [{ status: "Menunggu", posisi: 0.6, jam: 10 }],
  },
  {
    nis: "0051234503",
    kategori: "Lainnya",
    lokasi: "Kelas XI TKJ 1",
    ket: "Gagang pintu kelas lepas.",
    bulan: "ini",
    langkah: [
      { status: "Menunggu", posisi: 0.65, jam: 7 },
      { status: "Selesai", posisi: 0.7, jam: 13, catatan: "Gagang pintu sudah dipasang lagi." },
    ],
  },
  {
    nis: "0051234504",
    kategori: "Meja/Kursi",
    lokasi: "Aula",
    ket: "Beberapa kursi lipat macet dan sulit dibuka.",
    bulan: "ini",
    langkah: [{ status: "Menunggu", posisi: 0.8, jam: 9 }],
  },
  {
    nis: "0051234505",
    kategori: "AC",
    lokasi: "Lab TKJ",
    ket: "AC berbunyi keras saat dinyalakan.",
    bulan: "ini",
    langkah: [{ status: "Menunggu", posisi: 0.9, jam: 8 }],
  },
];

/**
 * Menghitung waktu demo di bulan lalu atau bulan ini, dalam WIB dan tidak pernah di masa depan.
 * Input: bulan, posisi hari (0 sampai 1), dan jam WIB. Output: objek Date.
 */
export function waktuDemo(bulan: Bulan, posisi: number, jam: number, sekarang = new Date()): Date {
  const [tahun = 0, bulanIni = 0, hariIni = 0] = tanggalWib(sekarang).split("-").map(Number);
  const indeksBulan = bulan === "ini" ? bulanIni - 1 : bulanIni - 2;
  // Hari ke-0 bulan berikutnya sama dengan hari terakhir bulan itu.
  const hariTerakhir =
    bulan === "ini" ? hariIni : new Date(Date.UTC(tahun, indeksBulan + 1, 0)).getUTCDate();

  const hari = 1 + Math.floor(posisi * (hariTerakhir - 1));
  const waktu = new Date(Date.UTC(tahun, indeksBulan, hari, jam - 7));
  return waktu < sekarang ? waktu : sekarang;
}

async function isiAkunDanKategori(db: Sql): Promise<void> {
  const passwordAdmin = await Bun.password.hash(ADMIN_DEMO.password);
  await db`
    INSERT INTO admin (username, nama, password)
    VALUES (${ADMIN_DEMO.username}, ${ADMIN_DEMO.nama}, ${passwordAdmin})
    ON CONFLICT DO NOTHING
  `;
  for (const siswa of SISWA_DEMO) {
    const password = await Bun.password.hash(siswa.password);
    await db`
      INSERT INTO siswa (nis, nama, kelas, password)
      VALUES (${siswa.nis}, ${siswa.nama}, ${siswa.kelas}, ${password})
      ON CONFLICT DO NOTHING
    `;
  }
  for (const nama of KATEGORI_DEMO) {
    await db`INSERT INTO kategori (ket_kategori) VALUES (${nama}) ON CONFLICT DO NOTHING`;
  }
}

async function isiAspirasi(db: Sql): Promise<void> {
  await db.begin(async (tx) => {
    for (const demo of ASPIRASI_DEMO) {
      const waktu = (langkah: Langkah) => waktuDemo(demo.bulan, langkah.posisi, langkah.jam);
      const awal = demo.langkah[0];
      const akhir = demo.langkah.at(-1) ?? awal;
      // Umpan balik adalah catatan dari langkah pertama pada status terakhir.
      const feedback = demo.langkah.find((langkah) => langkah.status === akhir.status)?.catatan;
      const sudahDitangani = demo.langkah.length > 1;

      const [aspirasi] = await tx<{ id_aspirasi: number }[]>`
        WITH pelaporan AS (
          INSERT INTO input_aspirasi (nis, id_kategori, lokasi, ket, dibuat_pada)
          SELECT ${demo.nis}, id_kategori, ${demo.lokasi}, ${demo.ket}, ${waktu(awal)}
          FROM kategori WHERE ket_kategori = ${demo.kategori}
          RETURNING id_pelaporan
        )
        INSERT INTO aspirasi (id_pelaporan, id_admin, status, feedback, diperbarui_pada)
        SELECT
          id_pelaporan,
          (SELECT id_admin FROM admin WHERE username = ${ADMIN_DEMO.username} AND ${sudahDitangani}),
          ${akhir.status},
          ${feedback ?? null},
          ${waktu(akhir)}
        FROM pelaporan
        RETURNING id_aspirasi
      `;
      if (!aspirasi) throw new Error(`Kategori ${demo.kategori} tidak ada`);

      for (const [urutan, langkah] of demo.langkah.entries()) {
        await tx`
          INSERT INTO histori_aspirasi (id_aspirasi, id_admin, status, catatan, dibuat_pada)
          VALUES (
            ${aspirasi.id_aspirasi},
            (SELECT id_admin FROM admin WHERE username = ${ADMIN_DEMO.username} AND ${urutan > 0}),
            ${langkah.status},
            ${langkah.catatan ?? null},
            ${waktu(langkah)}
          )
        `;
      }
    }
  });
}

/**
 * Mengisi akun, kategori, dan aspirasi demo. Aman dijalankan berulang: akun dan kategori yang
 * sudah ada tidak diubah, dan aspirasi demo hanya diisi kalau belum ada aspirasi sama sekali.
 * Input: koneksi database. Output: jumlah aspirasi yang ditambahkan.
 */
export async function isiDataDemo(db: Sql): Promise<number> {
  await isiAkunDanKategori(db);

  const [ada] = await db`SELECT 1 FROM input_aspirasi LIMIT 1`;
  if (ada) return 0;

  await isiAspirasi(db);
  return ASPIRASI_DEMO.length;
}

if (import.meta.main) {
  const jumlah = await isiDataDemo(sql);
  console.log(
    jumlah > 0
      ? `Data demo terisi, termasuk ${jumlah} aspirasi.`
      : "Akun dan kategori demo sudah dipastikan ada. Aspirasi dilewati karena tabelnya sudah berisi.",
  );
  await sql.end();
}
