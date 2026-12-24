import type { TransactionSql } from "postgres";
import { sql } from "../../db/client";
import { lokasiRuangan } from "../../db/lokasi";
import type { Rentang } from "../../lib/waktu";

export const DAFTAR_STATUS = ["Menunggu", "Proses", "Selesai"] as const;
export type Status = (typeof DAFTAR_STATUS)[number];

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
  dibuat_pada: Date;
  status: Status;
  feedback: string | null;
  diperbarui_pada: Date;
  dinilai_beres_pada: Date | null;
  jumlah_dukungan: number;
};

export type AspirasiBaru = {
  nis: string;
  idKategori: number;
  idRuangan: number;
  ket: string;
  foto: string | null;
};

export type FilterAspirasi = {
  hari?: Rentang;
  bulan?: Rentang;
  nis?: string;
  idKategori?: number;
  idRuangan?: number;
  status?: Status;
};

/**
 * Menyimpan aspirasi baru ke input_aspirasi, aspirasi, dan histori_aspirasi dalam satu transaksi.
 * `lokasi` ditulis dari data ruangan. Kalau satu langkah gagal, tidak ada yang tersimpan.
 * Input: data aspirasi. Output: id_aspirasi, atau undefined kalau ruangannya tidak ada atau lorong.
 */
export async function simpanAspirasi(data: AspirasiBaru): Promise<number | undefined> {
  return sql.begin(async (tx) => {
    const [aspirasi] = await tx<{ id_aspirasi: number }[]>`
      WITH pelaporan AS (
        INSERT INTO input_aspirasi (nis, id_kategori, id_ruangan, lokasi, ket, foto)
        SELECT
          ${data.nis}, ${data.idKategori}::int, r.id_ruangan, ${lokasiRuangan()},
          ${data.ket}, ${data.foto}
        FROM ruangan r
        JOIN gedung g USING (id_gedung)
        WHERE r.id_ruangan = ${data.idRuangan} AND r.nama IS NOT NULL
        RETURNING id_pelaporan
      )
      INSERT INTO aspirasi (id_pelaporan) SELECT id_pelaporan FROM pelaporan
      RETURNING id_aspirasi
    `;
    if (!aspirasi) return undefined;

    await tx`
      INSERT INTO histori_aspirasi (id_aspirasi, status)
      VALUES (${aspirasi.id_aspirasi}, 'Menunggu')
    `;
    return aspirasi.id_aspirasi;
  });
}

// Kolom dan gabungan tabel yang sama untuk daftar dan detail.
function pilihAspirasi() {
  return sql`
    SELECT
      a.id_aspirasi, i.nis, s.nama AS nama_siswa, s.kelas, i.id_kategori, k.ket_kategori,
      i.id_ruangan, r.nama AS nama_ruangan, r.label AS label_ruangan, i.lokasi,
      i.ket, i.foto IS NOT NULL AS ada_foto, i.dibuat_pada,
      a.status, a.feedback, a.diperbarui_pada, a.dinilai_beres_pada,
      (SELECT count(*)::int FROM dukungan d WHERE d.id_aspirasi = a.id_aspirasi) AS jumlah_dukungan
    FROM input_aspirasi i
    JOIN aspirasi a USING (id_pelaporan)
    JOIN siswa s USING (nis)
    JOIN kategori k USING (id_kategori)
    LEFT JOIN ruangan r USING (id_ruangan)
  `;
}

// Tiap filter menjadi potongan SQL sendiri, jadi bisa digabung bebas. Waktu dibandingkan sebagai
// rentang, bukan lewat fungsi seperti date_trunc, supaya index tanggal tetap terpakai.
function syaratFilter(filter: FilterAspirasi) {
  const { hari, bulan, nis, idKategori, idRuangan, status } = filter;
  const dalamRentang = (rentang: Rentang | undefined) =>
    rentang
      ? sql`AND i.dibuat_pada >= ${rentang.mulai} AND i.dibuat_pada < ${rentang.akhir}`
      : sql``;

  return sql`
    WHERE true
    ${dalamRentang(hari)}
    ${dalamRentang(bulan)}
    ${nis ? sql`AND i.nis = ${nis}` : sql``}
    ${idKategori ? sql`AND i.id_kategori = ${idKategori}` : sql``}
    ${idRuangan ? sql`AND i.id_ruangan = ${idRuangan}` : sql``}
    ${status ? sql`AND a.status = ${status}` : sql``}
  `;
}

function terbaruDulu() {
  return sql`ORDER BY i.dibuat_pada DESC, i.id_pelaporan DESC`;
}

/**
 * Mencari aspirasi dari yang terbaru, dibagi per halaman.
 * Input: filter, nomor halaman mulai dari 1, dan jumlah baris per halaman.
 * Output: baris di halaman itu dan jumlah seluruh baris yang cocok.
 */
export async function cariAspirasi(filter: FilterAspirasi, halaman: number, perHalaman: number) {
  const [baris, [jumlah]] = await Promise.all([
    sql<Aspirasi[]>`
      ${pilihAspirasi()}
      ${syaratFilter(filter)}
      ${terbaruDulu()}
      LIMIT ${perHalaman} OFFSET ${(halaman - 1) * perHalaman}
    `,
    sql<{ total: number }[]>`
      SELECT count(*)::int AS total
      FROM input_aspirasi i
      JOIN aspirasi a USING (id_pelaporan)
      ${syaratFilter(filter)}
    `,
  ]);
  return { baris, total: jumlah?.total ?? 0 };
}

/**
 * Mengambil semua aspirasi yang cocok sekaligus, untuk diunduh atau dicetak.
 * Input: filter. Output: daftar aspirasi dari yang terbaru.
 */
export async function ambilSemuaAspirasi(filter: FilterAspirasi) {
  return sql<Aspirasi[]>`${pilihAspirasi()} ${syaratFilter(filter)} ${terbaruDulu()}`;
}

/**
 * Menghitung penanda yang berubah setiap ada aspirasi, status, catatan, penilaian, atau dukungan
 * baru. Aspirasi, status, dan catatan selalu menambah satu baris histori, jadi cukup dihitung.
 * Output: teks yang hanya untuk dibandingkan dengan penanda sebelumnya.
 */
export async function hitungPenanda(): Promise<string> {
  const [baris] = await sql<{ penanda: string }[]>`
    SELECT concat_ws('-',
      (SELECT count(*) FROM histori_aspirasi),
      (SELECT count(dinilai_beres_pada) FROM aspirasi),
      (SELECT count(*) FROM dukungan),
      (SELECT extract(epoch FROM max(dibuat_pada)) FROM dukungan)
    ) AS penanda
  `;
  return baris?.penanda ?? "";
}

/**
 * Mengambil satu aspirasi.
 * Input: id_aspirasi. Output: data aspirasi, atau undefined kalau tidak ada.
 */
export async function ambilAspirasi(idAspirasi: number) {
  const [aspirasi] = await sql<Aspirasi[]>`
    ${pilihAspirasi()}
    WHERE a.id_aspirasi = ${idAspirasi}
  `;
  return aspirasi;
}

/**
 * Menghitung laporan dengan ruangan dan kategori yang sama, dalam 6 bulan sampai laporan ini
 * dikirim.
 * Input: id_aspirasi yang punya ruangan. Output: jumlah, termasuk laporan ini.
 */
export async function hitungBerulang(idAspirasi: number): Promise<number> {
  const [baris] = await sql<{ jumlah: number }[]>`
    SELECT count(*)::int AS jumlah
    FROM aspirasi a
    JOIN input_aspirasi ini USING (id_pelaporan)
    JOIN input_aspirasi sama
      ON sama.id_ruangan = ini.id_ruangan
      AND sama.id_kategori = ini.id_kategori
      AND sama.dibuat_pada <= ini.dibuat_pada
      AND sama.dibuat_pada AT TIME ZONE 'Asia/Jakarta'
        >= ini.dibuat_pada AT TIME ZONE 'Asia/Jakarta' - interval '6 months'
    WHERE a.id_aspirasi = ${idAspirasi}
  `;
  return baris?.jumlah ?? 0;
}

/**
 * Mengambil pemilik dan nama file foto sebuah aspirasi.
 * Input: id_aspirasi. Output: NIS dan nama foto, atau undefined kalau tidak ada.
 */
export async function ambilFotoAspirasi(idAspirasi: number) {
  const [baris] = await sql<{ nis: string; foto: string | null }[]>`
    SELECT i.nis, i.foto
    FROM aspirasi a JOIN input_aspirasi i USING (id_pelaporan)
    WHERE a.id_aspirasi = ${idAspirasi}
  `;
  return baris;
}

/**
 * Membaca keadaan aspirasi sekaligus mengunci barisnya sampai transaksi selesai, supaya perubahan
 * lain di aspirasi yang sama menunggu giliran.
 * Input: transaksi dan id_aspirasi. Output: status, NIS pemilik, dan waktu dinilai, atau undefined.
 */
export async function kunciAspirasi(tx: TransactionSql, idAspirasi: number) {
  const [baris] = await tx<{ status: Status; nis: string; dinilai_beres_pada: Date | null }[]>`
    SELECT a.status, i.nis, a.dinilai_beres_pada
    FROM aspirasi a JOIN input_aspirasi i USING (id_pelaporan)
    WHERE a.id_aspirasi = ${idAspirasi}
    FOR UPDATE OF a
  `;
  return baris;
}
