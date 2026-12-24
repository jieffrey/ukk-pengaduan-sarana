import { HTTPException } from "hono/http-exception";
import { bentrok, inputSalah } from "../../lib/validasi";
import { kirimAspirasi } from "../aspirasi/aspirasi.service";
import { aturDukungan } from "../dukungan/dukungan.service";
import { type Alat, simpanKartuAsing } from "../perangkat/perangkat.repository";
import { cariKategori } from "../tebakan/tebakan.repository";
import { NAMA_KATEGORI } from "../tebakan/tebakan.service";
import { ambilLaporanAktif, cariPemilikKartu } from "./panel.repository";

const KETERANGAN = "Dilaporkan lewat panel di ruangan.";

type HasilLapor = { hasil: "dilaporkan" | "ikut"; jumlah: number };

/**
 * Menyusun status tiap barang di ruangan panel.
 * Input: panel. Output: nama ruangan, dan status per barang atau null kalau tidak ada laporan aktif.
 */
export async function statusPanel(alat: Alat) {
  const aktif = await ambilLaporanAktif(alat.id_ruangan);
  const status = Object.entries(NAMA_KATEGORI).map(([barang, kategori]) => {
    // Yang pertama ketemu juga yang dipakai kalau siswa ikut.
    const laporan = aktif.find((satu) => satu.ket_kategori === kategori);
    return [barang, laporan?.status ?? null];
  });
  return { ruangan: alat.nama_ruangan, status: Object.fromEntries(status) };
}

/**
 * Mengenali siswa dari kartunya. Kartu yang belum terdaftar dicatat supaya bisa disalin admin.
 * Input: panel dan nomor kartu. Output: NIS dan nama siswa. Gagal: 404.
 */
export async function kenaliKartu(alat: Alat, uid: string) {
  const siswa = await cariPemilikKartu(uid);
  if (siswa) return siswa;
  await simpanKartuAsing(alat.id_perangkat, uid);
  throw new HTTPException(404, { message: `Kartu ${uid} tidak terdaftar` });
}

async function lapor(alat: Alat, uid: string, namaKategori: string): Promise<HasilLapor> {
  const { nis } = await kenaliKartu(alat, uid);
  const kategori = await cariKategori(namaKategori);
  if (!kategori) throw inputSalah(`Kategori ${namaKategori} sudah dihapus atau diganti namanya`);

  const aktif = (await ambilLaporanAktif(alat.id_ruangan)).filter(
    (satu) => satu.ket_kategori === namaKategori,
  );
  // Yang diperiksa semua laporan aktif barang itu, bukan hanya laporan yang dipakai.
  if (aktif.some((satu) => satu.nis_ikut.includes(nis))) {
    throw bentrok("Kamu sudah ikut di laporan ini");
  }

  const [dipakai] = aktif;
  if (dipakai) {
    const { jumlah_dukungan } = await aturDukungan(dipakai.id_aspirasi, nis, true);
    // Ditambah satu untuk pelapornya.
    return { hasil: "ikut", jumlah: jumlah_dukungan + 1 };
  }
  const { id_kategori: idKategori } = kategori;
  await kirimAspirasi({ nis, idKategori, idRuangan: alat.id_ruangan, ket: KETERANGAN }, null);
  return { hasil: "dilaporkan", jumlah: 1 };
}

// Laporan dikerjakan satu per satu. Permintaan yang dikirim ulang karena WiFi putus baru diperiksa
// setelah yang pertama tersimpan, jadi tidak membuat laporan dobel.
let antrean: Promise<unknown> = Promise.resolve();

/**
 * Mencatat laporan dari panel. Kalau barangnya sudah dilaporkan, siswa itu ikut di laporan yang ada.
 * Input: panel, nomor kartu, dan nama kategori barangnya.
 * Output: "dilaporkan" atau "ikut", dan jumlah siswanya termasuk pelapor.
 * Gagal: 400 kalau kategorinya sudah tidak ada, 404 kalau kartunya tidak terdaftar, atau 409 kalau
 * siswa itu sudah melapor atau ikut.
 */
export function laporDariPanel(alat: Alat, uid: string, namaKategori: string) {
  const hasil = antrean.then(() => lapor(alat, uid, namaKategori));
  // Laporan yang gagal tidak menghentikan laporan berikutnya.
  antrean = hasil.catch(() => {});
  return hasil;
}
