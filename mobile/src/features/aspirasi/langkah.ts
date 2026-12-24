// Isi berkas ini sama dengan web/src/features/aspirasi/langkah.ts. Kalau diubah, ubah dua-duanya.

import { formatTanggalJam, TULISAN_STATUS } from "@/lib/format";
import type { DetailAspirasi, Histori } from "@/lib/tipe";

/**
 * Mencari kabar terbaru dari admin, yaitu umpan balik atau catatan terakhirnya.
 * Input: histori dari yang paling lama. Output: teksnya, atau null kalau belum ada sejak laporan
 * dikirim atau dibuka lagi. Baris tanpa nama admin dibuat oleh siswa.
 */
export function catatanTerakhir(histori: Histori[]): string | null {
  const dariSiswa = histori.findLastIndex((baris) => !baris.nama_admin);
  return histori.slice(dariSiswa + 1).findLast((baris) => baris.catatan)?.catatan ?? null;
}

type Catatan = { id: number; teks: string; waktu: string };

export type Langkah = {
  id: string;
  judul: string;
  keterangan: string;
  tercapai: boolean;
  catatan: Catatan[];
};

function judulLangkah(baris: Histori, sebelumnya: Histori | undefined): string {
  if (!sebelumnya) return "Dikirim";
  // Status hanya bisa kembali ke Menunggu kalau siswa menilai masih rusak.
  return baris.status === "Menunggu" ? "Masih rusak" : TULISAN_STATUS[baris.status];
}

/**
 * Menyusun garis waktu dari histori. Tiap perubahan status jadi satu langkah, lalu catatan progres
 * masuk ke langkah yang sedang berjalan. Langkah yang belum tercapai ditambahkan di akhir.
 * Input: detail aspirasi, dan keterangan untuk langkah Selesai yang belum tercapai.
 * Output: langkah dari yang paling awal.
 */
export function susunLangkah(aspirasi: DetailAspirasi, saatSelesai: string): Langkah[] {
  const langkah: Langkah[] = [];
  aspirasi.histori.forEach((baris, urutan) => {
    const sebelumnya = aspirasi.histori[urutan - 1];
    const waktu = formatTanggalJam(baris.dibuat_pada);
    const keterangan = baris.nama_admin ? `${waktu}, ${baris.nama_admin}` : waktu;
    if (baris.status !== sebelumnya?.status) {
      langkah.push({
        id: String(baris.id_histori),
        judul: judulLangkah(baris, sebelumnya),
        keterangan,
        tercapai: true,
        catatan: [],
      });
    }
    if (baris.catatan) {
      langkah.at(-1)?.catatan.push({ id: baris.id_histori, teks: baris.catatan, waktu });
    }
  });

  const belum = { tercapai: false, catatan: [] };
  if (aspirasi.status === "Menunggu") {
    langkah.push({ ...belum, id: "proses", judul: "Diproses", keterangan: "Menunggu petugas" });
  }
  if (aspirasi.status !== "Selesai") {
    langkah.push({ ...belum, id: "selesai", judul: "Selesai", keterangan: saatSelesai });
  }
  if (aspirasi.dinilai_beres_pada) {
    langkah.push({
      id: "dinilai",
      judul: "Dinilai sudah beres",
      keterangan: formatTanggalJam(aspirasi.dinilai_beres_pada),
      tercapai: true,
      catatan: [],
    });
  }
  return langkah;
}
