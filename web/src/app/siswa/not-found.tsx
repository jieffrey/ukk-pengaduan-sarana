import { TidakDitemukan } from "@/components/tidak-ditemukan";

/**
 * Tampil kalau data siswa yang dibuka tidak ada.
 * Dibuat per role supaya menu di layout tetap tampil.
 */
export default function NotFound() {
  return <TidakDitemukan href="/siswa" tujuan="aspirasi saya" />;
}
