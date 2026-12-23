import { sql } from "../../db/client";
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
  lokasi: string;
  ket: string;
  ada_foto: boolean;
  dibuat_pada: Date;
  status: Status;
  feedback: string | null;
  diperbarui_pada: Date;
};

export type AspirasiBaru = {
  nis: string;
  idKategori: number;
  lokasi: string;
  ket: string;
  foto: string | null;
};

export type FilterAspirasi = {
  hari?: Rentang;
  bulan?: Rentang;
  nis?: string;
  idKategori?: number;
  status?: Status;
};

/**
 * Menyimpan aspirasi baru ke input_aspirasi, aspirasi, dan histori_aspirasi dalam satu transaksi.
 * Input: data aspirasi. Output: id_aspirasi. Kalau satu langkah gagal, tidak ada yang tersimpan.
 */
export async function simpanAspirasi(data: AspirasiBaru): Promise<number> {
  return sql.begin(async (tx) => {
    const [aspirasi] = await tx<{ id_aspirasi: number }[]>`
      WITH pelaporan AS (
        INSERT INTO input_aspirasi (nis, id_kategori, lokasi, ket, foto)
        VALUES (${data.nis}, ${data.idKategori}, ${data.lokasi}, ${data.ket}, ${data.foto})
        RETURNING id_pelaporan
      )
      INSERT INTO aspirasi (id_pelaporan) SELECT id_pelaporan FROM pelaporan
      RETURNING id_aspirasi
    `;
    if (!aspirasi) throw new Error("Aspirasi tidak tersimpan");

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
      i.lokasi, i.ket, i.foto IS NOT NULL AS ada_foto, i.dibuat_pada,
      a.status, a.feedback, a.diperbarui_pada
    FROM input_aspirasi i
    JOIN aspirasi a USING (id_pelaporan)
    JOIN siswa s USING (nis)
    JOIN kategori k USING (id_kategori)
  `;
}

// Tiap filter menjadi potongan SQL sendiri, jadi bisa digabung bebas. Waktu dibandingkan sebagai
// rentang, bukan lewat fungsi seperti date_trunc, supaya index tanggal tetap terpakai.
function syaratFilter(filter: FilterAspirasi) {
  const { hari, bulan, nis, idKategori, status } = filter;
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
    ${status ? sql`AND a.status = ${status}` : sql``}
  `;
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
      ORDER BY i.dibuat_pada DESC, i.id_pelaporan DESC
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
