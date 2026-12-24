// Mengukur lama query yang paling sering dipakai, dengan index dan tanpa index.
// Jalankan dengan `bun run ukur`. Sama seperti bun test, setup.ts dijalankan lebih dulu, jadi yang
// dipakai selalu database test, dan database yang namanya tidak berakhiran _test ditolak.
import { sql } from "../src/db/client";
import { bulanTerakhir, rentangBulan, rentangHari, tanggalWib } from "../src/lib/waktu";
import { cariAspirasi } from "../src/modules/aspirasi/aspirasi.repository";
import { susunDashboard } from "../src/modules/dashboard/dashboard.service";
import { ambilHistori } from "../src/modules/histori/histori.repository";
import { ambilKabar } from "../src/modules/kabar/kabar.repository";
import { ambilDenah } from "../src/modules/ruangan/ruangan.repository";
import { isiAkunTes } from "./bantu";

const JUMLAH_LAPORAN = 5000;
const JUMLAH_SISWA = 500;
const PUTARAN = 5;
const ULANG = 20;

/**
 * Mengisi 5.000 laporan dari 500 siswa selama setahun, di 48 ruangan. Laporan yang lebih lama dari
 * 14 hari sudah Selesai.
 */
async function isiLaporan(): Promise<void> {
  await isiAkunTes();
  await sql.begin(async (tx) => {
    // Angka acaknya selalu sama, supaya dua kali pengukuran memakai isi yang sama.
    await tx`SELECT setseed(0.5)`;
    await tx`
      INSERT INTO siswa (nis, nama, kelas, password)
      SELECT lpad(n::text, 10, '0'), 'Siswa ' || n, 'X RPL', '-'
      FROM generate_series(1, ${JUMLAH_SISWA}::int) n
    `;
    await tx`
      INSERT INTO kategori (ket_kategori)
      VALUES ('AC'), ('Lampu'), ('Proyektor'), ('Meja/Kursi'), ('Lainnya')
    `;
    await tx`INSERT INTO gedung (nama) VALUES ('Gedung 1'), ('Gedung 2')`;
    await tx`
      INSERT INTO ruangan (id_gedung, lantai, sisi, urutan, nama, label)
      SELECT g, l, 'bawah', u, 'Ruang ' || l || u, l || '' || u
      FROM generate_series(1, 2) g, generate_series(1, 4) l, generate_series(1, 6) u
    `;
    await tx`
      INSERT INTO input_aspirasi (nis, id_kategori, id_ruangan, lokasi, ket, dibuat_pada)
      SELECT
        lpad(ceil(random() * ${JUMLAH_SISWA}::int)::text, 10, '0'), ceil(random() * 5),
        ceil(random() * 48), 'Ruang 11, Gedung 1 lantai 1',
        'AC menyala tapi tidak dingin sejak Senin, sudah dicoba dimatikan dulu.',
        now() - random() * interval '365 days'
      FROM generate_series(1, ${JUMLAH_LAPORAN}::int)
    `;
    await tx`
      INSERT INTO aspirasi (id_pelaporan, id_admin, status, diperbarui_pada)
      SELECT
        id_pelaporan, 1,
        CASE
          WHEN dibuat_pada < now() - interval '14 days' THEN 'Selesai'
          WHEN random() < 0.5 THEN 'Proses'
          ELSE 'Menunggu'
        END::status_aspirasi,
        dibuat_pada
      FROM input_aspirasi
    `;
    // Tiap status yang sudah dilewati punya satu baris histori, berjarak satu hari.
    await tx`
      INSERT INTO histori_aspirasi (id_aspirasi, id_admin, status, dibuat_pada)
      SELECT
        a.id_aspirasi, CASE WHEN s.status <> 'Menunggu' THEN 1 END, s.status,
        LEAST(a.diperbarui_pada + (s.urutan - 1) * interval '1 day', now())
      FROM aspirasi a
      JOIN unnest(enum_range(NULL::status_aspirasi)) WITH ORDINALITY AS s (status, urutan)
        ON s.status <= a.status
    `;
    await tx`
      INSERT INTO dukungan (id_aspirasi, nis)
      SELECT
        ceil(random() * ${JUMLAH_LAPORAN}::int),
        lpad(ceil(random() * ${JUMLAH_SISWA}::int)::text, 10, '0')
      FROM generate_series(1, ${JUMLAH_LAPORAN}::int)
      ON CONFLICT DO NOTHING
    `;
  });
  // PostgreSQL memilih cara membaca tabel dari statistik isinya, jadi statistiknya diperbarui dulu.
  await sql`ANALYZE`;
}

const SEKARANG = new Date();
const SISWA = "0000000123";
const bulan = rentangBulan(bulanTerakhir(SEKARANG, 1)[0] ?? "") ?? undefined;
const hari = rentangHari(tanggalWib(SEKARANG)) ?? undefined;

/** Nama query dan fungsi yang menjalankannya. Semuanya fungsi yang juga dipakai aplikasi. */
const DAFTAR_QUERY: [string, () => Promise<unknown>][] = [
  ["Daftar aspirasi, tanpa filter", () => cariAspirasi({}, 1, 10)],
  ["Daftar aspirasi, satu tanggal", () => cariAspirasi({ hari }, 1, 10)],
  ["Daftar aspirasi, satu bulan", () => cariAspirasi({ bulan }, 1, 10)],
  ["Daftar aspirasi, satu kategori", () => cariAspirasi({ idKategori: 1 }, 1, 10)],
  ["Daftar aspirasi, satu ruangan", () => cariAspirasi({ idRuangan: 1 }, 1, 10)],
  ["Daftar aspirasi, status Menunggu", () => cariAspirasi({ status: "Menunggu" }, 1, 10)],
  ["Daftar aspirasi, kategori dan bulan", () => cariAspirasi({ idKategori: 1, bulan }, 1, 10)],
  ["Laporan milik satu siswa", () => cariAspirasi({ nis: SISWA }, 1, 10)],
  ["Histori satu laporan", () => ambilHistori(1)],
  ["Kabar satu siswa", () => ambilKabar(SISWA, 30)],
  ["Denah", () => ambilDenah()],
  ["Dashboard 6 bulan", () => susunDashboard(SEKARANG, 6)],
];

/** Menjalankan satu query berkali-kali. Output: lama tiap kali dalam milidetik. */
async function ukur(jalankan: () => Promise<unknown>): Promise<number[]> {
  // Yang pertama tidak dihitung, karena PostgreSQL masih menyusun rencana query-nya.
  await jalankan();
  const lama: number[] = [];
  for (let ke = 0; ke < ULANG; ke++) {
    const mulai = performance.now();
    await jalankan();
    lama.push(performance.now() - mulai);
  }
  return lama;
}

/** Mengambil nilai tengah, yang tidak terpengaruh satu dua angka yang kebetulan tinggi. */
function nilaiTengah(angka: number[]): number {
  return angka.toSorted((a, b) => a - b)[Math.floor(angka.length / 2)] ?? 0;
}

await isiLaporan();
const daftarIndex = await sql<{ nama: string; perintah: string }[]>`
  SELECT indexname AS nama, indexdef AS perintah FROM pg_indexes
  WHERE schemaname = 'public' AND indexname LIKE 'idx_%'
`;

const hasil = DAFTAR_QUERY.map(([nama, jalankan]) => ({
  nama,
  jalankan,
  dengan: [] as number[],
  tanpa: [] as number[],
}));
// Bergantian, supaya keduanya sama-sama terkena kalau laptopnya sedang lambat.
for (let putaran = 0; putaran < PUTARAN; putaran++) {
  for (const query of hasil) query.dengan.push(...(await ukur(query.jalankan)));
  for (const { nama } of daftarIndex) await sql`DROP INDEX ${sql(nama)}`;
  for (const query of hasil) query.tanpa.push(...(await ukur(query.jalankan)));
  for (const { perintah } of daftarIndex) await sql.unsafe(perintah);
}

console.log(
  `${JUMLAH_LAPORAN} laporan, ${daftarIndex.length} index, ${PUTARAN * ULANG} kali ulang`,
);
console.table(
  hasil.map(({ nama, dengan, tanpa }) => ({
    Query: nama,
    "Dengan index (ms)": nilaiTengah(dengan).toFixed(2),
    "Tanpa index (ms)": nilaiTengah(tanpa).toFixed(2),
  })),
);
await sql.end();
