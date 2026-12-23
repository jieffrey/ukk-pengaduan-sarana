"use client";

import { Tombol } from "./tombol";

/** Isi halaman error. `cobaLagi` mengambil ulang data halaman tanpa memuat ulang browser. */
export function GagalMemuat({ cobaLagi }: { cobaLagi: () => void }) {
  return (
    <div role="alert" className="space-y-4">
      <h1 className="text-2xl font-bold">Data tidak bisa dimuat</h1>
      <p>Server sedang bermasalah atau belum jalan. Tunggu sebentar, lalu coba lagi.</p>
      <Tombol gaya="utama" onClick={cobaLagi}>
        Coba lagi
      </Tombol>
    </div>
  );
}
