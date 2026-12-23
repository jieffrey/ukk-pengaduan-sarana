import { HealthStatus } from "@/features/health/health-status";

export default function HomePage() {
  return (
    <>
      <h1 className="text-2xl font-bold">Aplikasi Pengaduan Sarana Sekolah</h1>
      <p className="mt-2 mb-8 text-slate-600">
        Laporkan kerusakan atau masalah sarana sekolah dan pantau penanganannya.
      </p>
      <HealthStatus />
    </>
  );
}
