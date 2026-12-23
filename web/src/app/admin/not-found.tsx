import { TidakDitemukan } from "@/components/tidak-ditemukan";

/**
 * Tampil kalau data yang dibuka admin tidak ada.
 * Dibuat per role supaya menu di layout tetap tampil.
 */
export default function NotFound() {
  return <TidakDitemukan href="/admin" tujuan="dashboard" />;
}
