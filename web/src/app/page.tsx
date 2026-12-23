import Link from "next/link";
import { kelasTombol } from "@/components/tombol";
import { HealthStatus } from "@/features/health/health-status";

export default function HomePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-2xl font-bold">Aplikasi Pengaduan Sarana Sekolah</h1>
      <p className="mt-2 text-redup">
        Laporkan kerusakan atau masalah sarana sekolah dan pantau penanganannya.
      </p>
      <Link href="/login" className={`my-6 ${kelasTombol("utama")}`}>
        Masuk
      </Link>
      <HealthStatus />
    </main>
  );
}
