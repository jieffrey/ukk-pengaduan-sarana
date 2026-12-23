"use client";

import { GagalMemuat } from "@/components/gagal-memuat";
import { HealthStatus } from "@/features/health/health-status";

/**
 * Tampil kalau halaman admin gagal dimuat. Input: `retry` dari Next.js.
 * Status sistem ikut ditampilkan, supaya admin tahu yang mati backend atau database.
 */
export default function ErrorAdmin({ retry }: { retry: () => void }) {
  return (
    <div className="space-y-8">
      <GagalMemuat cobaLagi={retry} />
      <HealthStatus />
    </div>
  );
}
