import type { Fragment, TransactionSql } from "postgres";
import { sql } from "../../db/client";
import type { Status } from "../aspirasi/aspirasi.repository";

export const DAFTAR_SISI = ["atas", "kanan", "bawah", "kiri", "tengah", "luar"] as const;
export type Sisi = (typeof DAFTAR_SISI)[number];

export type Gedung = { id_gedung: number; nama: string };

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

export type RuanganDenah = Ruangan & {
  status: Status | null;
  jumlah_aktif: number;
  hari_terlama: number | null;
};

/** Letak satu sisi. Semua perubahan ruangan terjadi di dalam satu sisi. */
export type Letak = { id_gedung: number; lantai: number; sisi: Sisi };

export type PetakBaru = { nama: string | null; label: string | null; datar: boolean };

// Menggabungkan baris ruangan menjadi satu array per gedung, jadi cukup satu query.
function perGedung(ruangan: Fragment) {
  return sql`
    SELECT
      g.id_gedung, g.nama,
      COALESCE(
        jsonb_agg(to_jsonb(r) - 'id_gedung' ORDER BY r.lantai, r.sisi, r.urutan)
          FILTER (WHERE r.id_ruangan IS NOT NULL),
        '[]'
      ) AS ruangan
    FROM gedung g
    LEFT JOIN (${ruangan}) r USING (id_gedung)
    GROUP BY g.id_gedung
    ORDER BY g.id_gedung
  `;
}

/** Mengambil semua gedung beserta ruangannya, urut lantai, sisi, lalu urutan. */
export async function ambilSemuaRuangan() {
  return sql<(Gedung & { ruangan: Ruangan[] })[]>`${perGedung(sql`SELECT * FROM ruangan`)}`;
}

/**
 * Mengambil semua gedung dan ruangannya, ditambah keadaan tiap ruangan.
 * Output: status paling mendesak, jumlah aspirasi yang belum Selesai, dan umur yang paling lama.
 */
export async function ambilDenah() {
  // Urutan enum status adalah Menunggu, Proses, Selesai. Jadi min() memilih Menunggu kalau ada.
  return sql<(Gedung & { ruangan: RuanganDenah[] })[]>`${perGedung(sql`
    SELECT
      r.*,
      min(a.status) AS status,
      count(a.id_aspirasi) AS jumlah_aktif,
      (now() AT TIME ZONE 'Asia/Jakarta')::date
        - (min(i.dibuat_pada) AT TIME ZONE 'Asia/Jakarta')::date AS hari_terlama
    FROM ruangan r
    LEFT JOIN (input_aspirasi i JOIN aspirasi a USING (id_pelaporan))
      ON i.id_ruangan = r.id_ruangan AND a.status <> 'Selesai'
    GROUP BY r.id_ruangan
  `)}`;
}

/** Menyimpan gedung baru. Input: nama. Output: gedung yang tersimpan. */
export async function simpanGedung(nama: string) {
  const [gedung] = await sql<Gedung[]>`
    INSERT INTO gedung (nama) VALUES (${nama}) RETURNING id_gedung, nama
  `;
  return gedung;
}

/** Mengganti nama gedung. Input: id dan nama. Output: gedung, atau undefined kalau tidak ada. */
export async function perbaruiGedung(id: number, nama: string) {
  const [gedung] = await sql<Gedung[]>`
    UPDATE gedung SET nama = ${nama} WHERE id_gedung = ${id} RETURNING id_gedung, nama
  `;
  return gedung;
}

/** Mencari letak satu ruangan. Input: id. Output: letaknya, atau undefined kalau tidak ada. */
export async function cariLetak(idRuangan: number) {
  const [letak] = await sql<Letak[]>`
    SELECT id_gedung, lantai, sisi FROM ruangan WHERE id_ruangan = ${idRuangan}
  `;
  return letak;
}

/**
 * Mengunci gedung sampai transaksi selesai, supaya admin lain yang mengubah gedung yang sama
 * menunggu giliran. Input: transaksi dan id gedung. Output: nama gedung, atau undefined.
 */
export async function kunciGedung(tx: TransactionSql, idGedung: number) {
  const [gedung] = await tx<Gedung[]>`
    SELECT id_gedung, nama FROM gedung WHERE id_gedung = ${idGedung} FOR UPDATE
  `;
  return gedung?.nama;
}

/**
 * Membaca isi satu sisi sesuai urutan, sekaligus menguncinya. Siswa yang mengirim aspirasi untuk
 * ruangan di sisi itu ikut menunggu. Input: transaksi dan letak. Output: daftar ruangan.
 */
export async function kunciSisi(tx: TransactionSql, letak: Letak) {
  return tx<Ruangan[]>`
    SELECT id_ruangan, lantai, sisi, urutan, nama, label, datar FROM ruangan
    WHERE id_gedung = ${letak.id_gedung} AND lantai = ${letak.lantai} AND sisi = ${letak.sisi}
    ORDER BY urutan
    FOR UPDATE
  `;
}

/**
 * Mencari nama yang sudah dipakai ruangan lain di gedung yang sama.
 * Input: transaksi, id gedung, daftar nama, dan id ruangan yang diabaikan (0 kalau tidak ada).
 * Output: nama yang dobel.
 */
export async function cariNamaDobel(
  tx: TransactionSql,
  idGedung: number,
  nama: string[],
  kecuali = 0,
): Promise<string[]> {
  const baris = await tx<{ nama: string }[]>`
    SELECT nama FROM ruangan
    WHERE id_gedung = ${idGedung} AND nama = ANY(${nama}) AND id_ruangan <> ${kecuali}
    ORDER BY lantai, sisi, urutan
  `;
  return baris.map((ruangan) => ruangan.nama);
}

/**
 * Menyimpan petak baru berurutan.
 * Input: transaksi, letak, urutan pertama, dan daftar petak. Output: petak yang tersimpan.
 */
export async function simpanPetak(
  tx: TransactionSql,
  letak: Letak,
  urutanPertama: number,
  petak: PetakBaru[],
) {
  const baris = petak.map((satu, indeks) => ({
    ...letak,
    ...satu,
    urutan: urutanPertama + indeks,
  }));
  return tx<Ruangan[]>`
    INSERT INTO ruangan ${tx(baris)}
    RETURNING id_ruangan, lantai, sisi, urutan, nama, label, datar
  `;
}

/**
 * Mengganti nama dan label.
 * Input: transaksi, id, nama, dan label. Output: ruangan, atau undefined kalau tidak ada.
 */
export async function perbaruiNama(
  tx: TransactionSql,
  idRuangan: number,
  nama: string,
  label: string,
) {
  const [ruangan] = await tx<Ruangan[]>`
    UPDATE ruangan SET nama = ${nama}, label = ${label} WHERE id_ruangan = ${idRuangan}
    RETURNING id_ruangan, lantai, sisi, urutan, nama, label, datar
  `;
  return ruangan;
}

/** Menulis urutan 1, 2, 3 sesuai susunan id yang diberikan. Input: transaksi dan daftar id. */
export async function simpanUrutan(tx: TransactionSql, idBerurutan: number[]): Promise<void> {
  await tx`
    UPDATE ruangan r SET urutan = susunan.urutan
    FROM unnest(${idBerurutan}::int[]) WITH ORDINALITY AS susunan (id_ruangan, urutan)
    WHERE r.id_ruangan = susunan.id_ruangan
  `;
}

/** Mencari ruangan yang sudah dipakai aspirasi. Input: transaksi dan daftar id. Output: namanya. */
export async function cariTerpakai(tx: TransactionSql, id: number[]): Promise<string[]> {
  const baris = await tx<{ nama: string }[]>`
    SELECT nama FROM ruangan
    WHERE id_ruangan = ANY(${id})
      AND EXISTS (SELECT 1 FROM input_aspirasi i WHERE i.id_ruangan = ruangan.id_ruangan)
    ORDER BY urutan
  `;
  return baris.map((ruangan) => ruangan.nama);
}

/** Menghapus petak. Input: transaksi dan daftar id. */
export async function hapusPetak(tx: TransactionSql, id: number[]): Promise<void> {
  await tx`DELETE FROM ruangan WHERE id_ruangan = ANY(${id})`;
}
