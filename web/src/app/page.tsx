import { Landing } from "@/features/landing/landing";

/**
 * Halaman `/` untuk pengunjung yang belum masuk. Pengguna yang membawa cookie login dialihkan ke
 * /beranda oleh aturan rewrites di next.config.ts.
 */
export default function HalamanDepan() {
  return <Landing />;
}
