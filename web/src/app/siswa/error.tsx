"use client";

import { GagalMemuat } from "@/components/gagal-memuat";

// Dibuat per role supaya menu di layout tetap tampil.
export default function ErrorSiswa({ retry }: { retry: () => void }) {
  return <GagalMemuat cobaLagi={retry} />;
}
