import type { Sql } from "postgres";
import { tanggalWib } from "../lib/waktu";
import { sql } from "./client";
import { lokasiRuangan } from "./lokasi";
import { GEDUNG_DEMO, LOKASI_LAMA, RUANGAN_DATAR } from "./ruangan-demo";

const ADMIN_DEMO = { username: "admin", nama: "Petugas Sarana", password: "admin123" };

const SISWA_DEMO = [
  { nis: "0051234501", nama: "Adi Pratama", kelas: "XII RPL 1", password: "siswa123" },
  { nis: "0051234502", nama: "Bunga Lestari", kelas: "XII RPL 2", password: "siswa123" },
  { nis: "0051234503", nama: "Cahyo Nugroho", kelas: "XI TKJ 1", password: "siswa123" },
  { nis: "0051234504", nama: "Dewi Anggraini", kelas: "XI TKJ 2", password: "siswa123" },
  { nis: "0051234505", nama: "Eka Saputra", kelas: "X RPL 1", password: "siswa123" },
];

// Kartu per NIS, sama dengan kartu di simulasi Wokwi.
const KARTU_DEMO = {
  "0051234501": "01:02:03:04",
  "0051234502": "11:22:33:44",
};

const KATEGORI_DEMO = ["AC", "Lampu", "Proyektor", "Meja/Kursi", "Lainnya"];

type Status = "Menunggu" | "Proses" | "Selesai";
type Bulan = "lalu" | "ini";

// posisi: letak hari dalam bulan itu, 0 untuk hari pertama dan 1 untuk hari terakhir.
type Langkah = { status: Status; posisi: number; jam: number; catatan?: string };

type AspirasiDemo = {
  nis: string;
  kategori: string;
  ruangan: string;
  ket: string;
  bulan: Bulan;
  langkah: [Langkah, ...Langkah[]];
  /** NIS siswa lain yang menekan "Saya juga". */
  dukungan?: string[];
  /** Aspirasi demo yang Selesai dianggap sudah dinilai beres, kecuali yang ditandai ini. */
  belumDinilai?: boolean;
};

const ASPIRASI_DEMO: AspirasiDemo[] = [
  {
    nis: "0051234501",
    kategori: "AC",
    ruangan: "Ruang 18",
    ket: "AC meneteskan air ke meja baris depan.",
    bulan: "lalu",
    langkah: [
      { status: "Menunggu", posisi: 0.1, jam: 8 },
      { status: "Proses", posisi: 0.15, jam: 10, catatan: "Teknisi AC dijadwalkan besok." },
      { status: "Proses", posisi: 0.2, jam: 13, catatan: "Saluran pembuangan sudah dibersihkan." },
      { status: "Selesai", posisi: 0.25, jam: 14, catatan: "AC sudah tidak menetes." },
    ],
    dukungan: ["0051234502"],
  },
  {
    nis: "0051234502",
    kategori: "Lampu",
    ruangan: "Lab RPL",
    ket: "Dua lampu di baris belakang mati.",
    bulan: "lalu",
    langkah: [
      { status: "Menunggu", posisi: 0.2, jam: 9 },
      { status: "Selesai", posisi: 0.25, jam: 11, catatan: "Dua lampu sudah diganti." },
    ],
    dukungan: ["0051234501", "0051234505"],
  },
  {
    nis: "0051234503",
    kategori: "Proyektor",
    ruangan: "Ruang 8",
    ket: "Gambar proyektor berbayang dan warnanya kuning.",
    bulan: "lalu",
    langkah: [
      { status: "Menunggu", posisi: 0.35, jam: 7 },
      { status: "Proses", posisi: 0.4, jam: 9, catatan: "Proyektor dibawa ke tempat servis." },
      { status: "Proses", posisi: 0.7, jam: 10, catatan: "Menunggu suku cadang lensa." },
    ],
    dukungan: ["0051234504"],
  },
  {
    nis: "0051234504",
    kategori: "AC",
    ruangan: "Ruang 4",
    ket: "AC menyala tapi tidak dingin.",
    bulan: "lalu",
    langkah: [{ status: "Menunggu", posisi: 0.45, jam: 9 }],
    dukungan: ["0051234502", "0051234503", "0051234505"],
  },
  {
    nis: "0051234505",
    kategori: "Meja/Kursi",
    ruangan: "Ruang 7",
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
    ruangan: "Toilet",
    ket: "Keran wastafel tidak bisa ditutup rapat.",
    bulan: "lalu",
    langkah: [
      { status: "Menunggu", posisi: 0.75, jam: 12 },
      { status: "Selesai", posisi: 0.8, jam: 10, catatan: "Keran sudah diganti." },
    ],
    dukungan: ["0051234503"],
    belumDinilai: true,
  },
  {
    nis: "0051234502",
    kategori: "Lainnya",
    ruangan: "Perpustakaan",
    ket: "Stopkontak dekat meja baca tidak ada listriknya.",
    bulan: "lalu",
    langkah: [{ status: "Menunggu", posisi: 0.9, jam: 13 }],
    dukungan: ["0051234504"],
  },
  {
    nis: "0051234503",
    kategori: "Lampu",
    ruangan: "Ruang 16",
    ket: "Lampu berkedip terus.",
    bulan: "ini",
    langkah: [
      { status: "Menunggu", posisi: 0.05, jam: 7 },
      { status: "Proses", posisi: 0.1, jam: 9, catatan: "Teknisi memeriksa jalur kabel." },
      { status: "Selesai", posisi: 0.2, jam: 14, catatan: "Fitting lampu sudah diganti." },
    ],
    dukungan: ["0051234505"],
  },
  {
    nis: "0051234504",
    kategori: "Proyektor",
    ruangan: "Lab Network",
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
    ruangan: "Ruang 7",
    ket: "Kaki meja guru goyang.",
    bulan: "ini",
    langkah: [
      { status: "Menunggu", posisi: 0.3, jam: 9 },
      { status: "Proses", posisi: 0.4, jam: 11, catatan: "Meja akan dilas hari Jumat." },
    ],
    dukungan: ["0051234502"],
  },
  {
    nis: "0051234501",
    kategori: "AC",
    ruangan: "Lab RPL",
    ket: "Remote AC hilang, suhu tidak bisa diatur.",
    bulan: "ini",
    langkah: [
      { status: "Menunggu", posisi: 0.45, jam: 8 },
      { status: "Proses", posisi: 0.5, jam: 10, catatan: "Remote pengganti sudah dipesan." },
      { status: "Proses", posisi: 0.7, jam: 9, catatan: "Remote dikirim dari toko." },
    ],
    dukungan: ["0051234502", "0051234505"],
  },
  {
    nis: "0051234502",
    kategori: "Lampu",
    ruangan: "Ruang 13",
    ket: "Lampu dekat papan tulis redup.",
    bulan: "ini",
    langkah: [{ status: "Menunggu", posisi: 0.6, jam: 10 }],
    dukungan: ["0051234501"],
  },
  {
    nis: "0051234503",
    kategori: "Lainnya",
    ruangan: "Ruang 8",
    ket: "Gagang pintu kelas lepas.",
    bulan: "ini",
    langkah: [
      { status: "Menunggu", posisi: 0.65, jam: 7 },
      { status: "Selesai", posisi: 0.7, jam: 13, catatan: "Gagang pintu sudah dipasang lagi." },
    ],
    dukungan: ["0051234501"],
  },
  {
    nis: "0051234504",
    kategori: "Meja/Kursi",
    ruangan: "Ruang 9",
    ket: "Beberapa kursi lipat macet dan sulit dibuka.",
    bulan: "ini",
    langkah: [{ status: "Menunggu", posisi: 0.8, jam: 9 }],
    dukungan: ["0051234503", "0051234505"],
  },
  {
    nis: "0051234505",
    kategori: "AC",
    ruangan: "Lab Network",
    ket: "AC berbunyi keras saat dinyalakan.",
    bulan: "ini",
    langkah: [{ status: "Menunggu", posisi: 0.9, jam: 8 }],
    dukungan: ["0051234504"],
  },
];

/**
 * Menghitung waktu demo di bulan lalu atau bulan ini, dalam WIB dan tidak pernah di masa depan.
 * Input: bulan, posisi hari (0 sampai 1), jam WIB, dan waktu sekarang. Output: objek Date.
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
  // Hash password sengaja lambat, jadi dihitung bersamaan.
  const hash = (akun: { password: string }) => Bun.password.hash(akun.password);
  const [passwordAdmin, passwordSiswa] = await Promise.all([
    hash(ADMIN_DEMO),
    Promise.all(SISWA_DEMO.map(hash)),
  ]);

  await db`
    INSERT INTO admin (username, nama, password)
    VALUES (${ADMIN_DEMO.username}, ${ADMIN_DEMO.nama}, ${passwordAdmin})
    ON CONFLICT DO NOTHING
  `;
  // Kabar sejak pertengahan bulan ini belum dibaca, supaya tanda kabar baru ikut terlihat di demo.
  const kabarDibaca = waktuDemo("ini", 0.6, 12);
  for (const [indeks, { nis, nama, kelas }] of SISWA_DEMO.entries()) {
    await db`
      INSERT INTO siswa (nis, nama, kelas, password, kabar_dibaca_pada)
      VALUES (${nis}, ${nama}, ${kelas}, ${passwordSiswa[indeks] ?? ""}, ${kabarDibaca})
      ON CONFLICT DO NOTHING
    `;
  }
  for (const nama of KATEGORI_DEMO) {
    await db`INSERT INTO kategori (ket_kategori) VALUES (${nama}) ON CONFLICT DO NOTHING`;
  }
}

// Hanya jalan kalau belum ada kartu sama sekali, supaya kartu yang diatur admin tidak berubah.
async function isiKartu(db: Sql): Promise<void> {
  const [ada] = await db`SELECT 1 FROM siswa WHERE uid_kartu IS NOT NULL LIMIT 1`;
  if (ada) return;

  for (const [nis, uid] of Object.entries(KARTU_DEMO)) {
    await db`UPDATE siswa SET uid_kartu = ${uid} WHERE nis = ${nis}`;
  }
}

// Meratakan data ruangan-demo.ts menjadi satu baris per petak.
function susunPetak(semuaLantai: (typeof GEDUNG_DEMO)[number]["lantai"]) {
  return Object.entries(semuaLantai).flatMap(([lantai, semuaSisi]) =>
    Object.entries(semuaSisi).flatMap(([sisi, semuaPetak]) =>
      semuaPetak.map((petak, indeks) => {
        const [nama = null, label = null] =
          typeof petak === "string" ? [`Ruang ${petak}`, petak] : (petak ?? []);
        const datar = nama !== null && RUANGAN_DATAR.includes(nama);
        return { lantai: Number(lantai), sisi, urutan: indeks + 1, nama, label, datar };
      }),
    ),
  );
}

// Hanya jalan kalau belum ada gedung sama sekali, supaya perubahan admin tidak tertimpa.
async function isiRuangan(db: Sql): Promise<void> {
  const [ada] = await db`SELECT 1 FROM gedung LIMIT 1`;
  if (ada) return;

  await db.begin(async (tx) => {
    for (const { nama, lantai } of GEDUNG_DEMO) {
      const [gedung] = await tx<{ id_gedung: number }[]>`
        INSERT INTO gedung (nama) VALUES (${nama}) RETURNING id_gedung
      `;
      const petak = susunPetak(lantai).map((baris) => ({ ...gedung, ...baris }));
      await tx`INSERT INTO ruangan ${tx(petak)}`;
    }
  });
}

// Untuk database yang sudah berisi demo versi lama: lokasinya masih teks bebas tanpa ruangan.
async function tautkanLokasiLama(db: Sql): Promise<number> {
  let jumlah = 0;
  for (const [lokasiLama, namaRuangan] of Object.entries(LOKASI_LAMA)) {
    const hasil = await db`
      UPDATE input_aspirasi i
      SET id_ruangan = r.id_ruangan, lokasi = ${lokasiRuangan()}
      FROM ruangan r JOIN gedung g USING (id_gedung)
      WHERE r.nama = ${namaRuangan} AND i.id_ruangan IS NULL AND i.lokasi = ${lokasiLama}
    `;
    jumlah += hasil.count;
  }
  return jumlah;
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
          INSERT INTO input_aspirasi (nis, id_kategori, id_ruangan, lokasi, ket, dibuat_pada)
          SELECT
            ${demo.nis}, k.id_kategori, r.id_ruangan, ${lokasiRuangan()}, ${demo.ket}, ${waktu(awal)}
          FROM kategori k, ruangan r JOIN gedung g USING (id_gedung)
          WHERE k.ket_kategori = ${demo.kategori} AND r.nama = ${demo.ruangan}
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
      if (!aspirasi) throw new Error(`${demo.kategori} atau ${demo.ruangan} tidak ada`);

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

// Aspirasinya dicari lewat pelapor dan keterangan, jadi demo versi lama ikut terisi. Hanya jalan
// kalau belum ada dukungan sama sekali, supaya dukungan yang dibatalkan siswa tidak muncul lagi.
async function isiDukunganDanPenilaian(db: Sql): Promise<void> {
  const [ada] = await db`SELECT 1 FROM dukungan LIMIT 1`;
  if (ada) return;

  await db.begin(async (tx) => {
    for (const { nis, ket, dukungan = [], belumDinilai } of ASPIRASI_DEMO) {
      const [aspirasi] = await tx<{ id_aspirasi: number; dibuat_pada: Date }[]>`
        SELECT a.id_aspirasi, i.dibuat_pada
        FROM aspirasi a JOIN input_aspirasi i USING (id_pelaporan)
        WHERE i.nis = ${nis} AND i.ket = ${ket}
        LIMIT 1
      `;
      if (!aspirasi) continue;

      for (const nisPendukung of dukungan) {
        await tx`
          INSERT INTO dukungan (id_aspirasi, nis, dibuat_pada)
          SELECT
            ${aspirasi.id_aspirasi}, nis,
            LEAST(${aspirasi.dibuat_pada}::timestamptz + interval '2 hours', now())
          FROM siswa WHERE nis = ${nisPendukung}
        `;
      }
      if (belumDinilai) continue;
      await tx`
        UPDATE aspirasi SET dinilai_beres_pada = LEAST(diperbarui_pada + interval '3 hours', now())
        WHERE id_aspirasi = ${aspirasi.id_aspirasi} AND status = 'Selesai'
          AND dinilai_beres_pada IS NULL
      `;
    }
  });
}

/**
 * Mengisi akun, kartu, kategori, ruangan, dan aspirasi demo. Aman dijalankan berulang: data yang
 * sudah ada tidak ditimpa dan tidak dihapus. Aspirasi demo versi lama ditautkan ke ruangannya.
 * Input: koneksi database. Output: jumlah aspirasi yang ditambahkan dan yang ditautkan.
 */
export async function isiDataDemo(db: Sql): Promise<{ ditambah: number; ditautkan: number }> {
  await isiAkunDanKategori(db);
  await isiKartu(db);
  await isiRuangan(db);
  const ditautkan = await tautkanLokasiLama(db);

  const [ada] = await db`SELECT 1 FROM input_aspirasi LIMIT 1`;
  if (!ada) await isiAspirasi(db);
  await isiDukunganDanPenilaian(db);

  return { ditambah: ada ? 0 : ASPIRASI_DEMO.length, ditautkan };
}

if (import.meta.main) {
  const { ditambah, ditautkan } = await isiDataDemo(sql);
  console.log("Akun, kategori, dan ruangan demo sudah dipastikan ada.");
  console.log(
    ditambah > 0
      ? `${ditambah} aspirasi demo ditambahkan.`
      : `Aspirasi demo dilewati karena tabelnya sudah berisi. ${ditautkan} aspirasi lama ditautkan ke ruangan.`,
  );
  await sql.end();
}
