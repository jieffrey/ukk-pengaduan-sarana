import { HTTPException } from "hono/http-exception";
import type { TransactionSql } from "postgres";
import { sql } from "../../db/client";
import { DATA_DOBEL, errorDatabase } from "../../lib/error-database";
import { bentrok, inputSalah } from "../../lib/validasi";
import {
  cariLetak,
  cariNamaDobel,
  cariTerpakai,
  type Gedung,
  hapusPetak,
  kunciGedung,
  kunciSisi,
  type Letak,
  type PetakBaru,
  perbaruiGedung,
  perbaruiNama,
  type Ruangan,
  simpanGedung,
  simpanPetak,
  simpanUrutan,
} from "./ruangan.repository";

function tidakDitemukan(label: string): HTTPException {
  return new HTTPException(404, { message: `${label} tidak ditemukan` });
}

function jelaskanGedungDobel(error: unknown, nama: string): unknown {
  return errorDatabase(error, DATA_DOBEL) ? bentrok(`Gedung "${nama}" sudah ada`) : error;
}

/** Menambah gedung kosong. Input: nama. Output: gedung. Gagal: 409 kalau namanya sudah ada. */
export async function tambahGedung(nama: string): Promise<Gedung | undefined> {
  try {
    return await simpanGedung(nama);
  } catch (error) {
    throw jelaskanGedungDobel(error, nama);
  }
}

/** Mengganti nama gedung. Input: id dan nama. Output: gedung. Gagal: 404 atau 409. */
export async function gantiNamaGedung(id: number, nama: string): Promise<Gedung> {
  let gedung: Gedung | undefined;
  try {
    gedung = await perbaruiGedung(id, nama);
  } catch (error) {
    throw jelaskanGedungDobel(error, nama);
  }
  if (!gedung) throw tidakDitemukan("Gedung");
  return gedung;
}

type AksiSisi<T> = (tx: TransactionSql, isi: Ruangan[], namaGedung: string) => Promise<T>;

// Semua perubahan ruangan lewat sini. Gedungnya dikunci dulu, jadi dua admin yang bekerja bersamaan
// bergantian, dan `isi` selalu keadaan terbaru sisi itu.
async function ubahSisi<T>(letak: Letak, aksi: AksiSisi<T>) {
  return sql.begin(async (tx) => {
    const namaGedung = await kunciGedung(tx, letak.id_gedung);
    if (!namaGedung)
      throw inputSalah("Gedung tidak ditemukan. Muat ulang halaman, lalu pilih lagi");
    return aksi(tx, await kunciSisi(tx, letak), namaGedung);
  });
}

async function letakRuangan(idRuangan: number): Promise<Letak> {
  const letak = await cariLetak(idRuangan);
  if (!letak) throw tidakDitemukan("Ruangan");
  return letak;
}

async function tambahPetak(letak: Letak, petak: PetakBaru[]) {
  return ubahSisi(letak, async (tx, isi, namaGedung) => {
    const nama = petak.flatMap((satu) => satu.nama ?? []);
    const dobel = await cariNamaDobel(tx, letak.id_gedung, nama);
    if (dobel.length > 0) {
      throw bentrok(`${dobel.join(", ")} sudah ada di ${namaGedung}. Ganti nama atau nomornya`);
    }
    if (letak.sisi === "tengah" && isi.length > 0) {
      throw bentrok(`Bagian tengah ${namaGedung} sudah terisi. Hapus dulu isinya`);
    }
    return simpanPetak(tx, letak, isi.length + 1, petak);
  });
}

/**
 * Menambah satu ruangan di urutan terakhir sebuah sisi.
 * Input: letak dan data ruangan. Output: ruangan baru. Gagal: 400 kalau gedungnya tidak ada, atau
 * 409 kalau namanya dobel atau bagian tengah gedung sudah terisi.
 */
export async function tambahRuangan(letak: Letak, ruangan: PetakBaru) {
  const [baru] = await tambahPetak(letak, [ruangan]);
  return baru;
}

/**
 * Menambah kelas bernomor sekaligus dalam satu transaksi, bernama "Ruang 28", "Ruang 29", dst.
 * Input: letak, nomor awal, dan nomor akhir. Output: daftar ruangan baru.
 * Gagal: 400 kalau gedungnya tidak ada, atau 409 menyebut semua nomor yang sudah ada. Kalau gagal,
 * tidak ada yang disimpan.
 */
export async function tambahKelas(letak: Letak, dari: number, sampai: number) {
  const nomor = Array.from({ length: sampai - dari + 1 }, (_, indeks) => String(dari + indeks));
  return tambahPetak(
    letak,
    nomor.map((label) => ({ nama: `Ruang ${label}`, label, datar: false })),
  );
}

/** Menambah lorong, yaitu petak tanpa nama. Input: letak. Output: petak baru. Gagal: 400. */
export async function tambahLorong(letak: Letak) {
  const [baru] = await tambahPetak(letak, [{ nama: null, label: null, datar: false }]);
  return baru;
}

/**
 * Mengganti nama dan label ruangan. `lokasi` di aspirasi yang sudah terkirim tidak ikut berubah.
 * Input: id, nama, dan label. Output: ruangan. Gagal: 404, atau 409 kalau namanya dobel.
 */
export async function gantiNamaRuangan(idRuangan: number, nama: string, label: string) {
  const letak = await letakRuangan(idRuangan);
  return ubahSisi(letak, async (tx, _isi, namaGedung) => {
    const [dobel] = await cariNamaDobel(tx, letak.id_gedung, [nama], idRuangan);
    if (dobel) throw bentrok(`${dobel} sudah ada di ${namaGedung}. Pakai nama lain`);

    const ruangan = await perbaruiNama(tx, idRuangan, nama, label);
    if (!ruangan) throw tidakDitemukan("Ruangan");
    return ruangan;
  });
}

/**
 * Menukar ruangan dengan tetangganya. Ruangan yang sudah di ujung tidak berpindah.
 * Input: id, dan -1 (ke arah awal) atau 1 (ke arah akhir).
 * Output: isi sisi itu sesuai urutan baru. Gagal: 404.
 */
export async function geserRuangan(idRuangan: number, geser: -1 | 1): Promise<Ruangan[]> {
  const letak = await letakRuangan(idRuangan);
  return ubahSisi(letak, async (tx, isi) => {
    const asal = isi.findIndex((ruangan) => ruangan.id_ruangan === idRuangan);
    const [ruangan, tetangga] = [isi[asal], isi[asal + geser]];
    if (!ruangan) throw tidakDitemukan("Ruangan");
    if (!tetangga) return isi;

    const id = isi.map((satu) => satu.id_ruangan);
    id[asal] = tetangga.id_ruangan;
    id[asal + geser] = ruangan.id_ruangan;
    await simpanUrutan(tx, id);
    return kunciSisi(tx, letak);
  });
}

/**
 * Menghapus satu ruangan atau lorong, lalu merapikan urutan yang tersisa.
 * Input: id. Gagal: 404, atau 409 kalau sudah dipakai aspirasi.
 */
export async function hapusRuangan(idRuangan: number): Promise<void> {
  const letak = await letakRuangan(idRuangan);
  await ubahSisi(letak, async (tx, isi) => {
    const [terpakai] = await cariTerpakai(tx, [idRuangan]);
    if (terpakai) {
      throw bentrok(
        `${terpakai} sudah dipakai aspirasi, jadi tidak bisa dihapus. Namanya masih bisa diganti`,
      );
    }
    await hapusPetak(tx, [idRuangan]);
    const sisa = isi.filter((ruangan) => ruangan.id_ruangan !== idRuangan);
    await simpanUrutan(
      tx,
      sisa.map((ruangan) => ruangan.id_ruangan),
    );
  });
}

/**
 * Menghapus semua isi satu sisi. Kalau satu saja sudah dipakai aspirasi, tidak ada yang dihapus.
 * Input: letak. Gagal: 400 kalau gedungnya tidak ada, atau 409 menyebut ruangan yang dipakai.
 */
export async function kosongkanSisi(letak: Letak): Promise<void> {
  await ubahSisi(letak, async (tx, isi) => {
    const id = isi.map((ruangan) => ruangan.id_ruangan);
    const terpakai = await cariTerpakai(tx, id);
    if (terpakai.length > 0) {
      throw bentrok(
        `${terpakai.join(", ")} sudah dipakai aspirasi, jadi sisi ini tidak bisa dikosongkan. Hapus ruangan lainnya satu per satu`,
      );
    }
    await hapusPetak(tx, id);
  });
}
