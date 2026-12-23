"use client";

import { GagalMemuat } from "@/components/gagal-memuat";

/** Tampil kalau halaman di luar menu siswa dan admin gagal dimuat. Input: `retry` dari Next.js. */
export default function ErrorAplikasi({ retry }: { retry: () => void }) {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <GagalMemuat cobaLagi={retry} />
    </main>
  );
}
