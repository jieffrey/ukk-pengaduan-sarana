"use client";

import { useLinkStatus } from "next/link";
import { useFormStatus } from "react-dom";
import { Tombol } from "./tombol";

/** Tombol submit untuk form pencarian. Teksnya berubah selama hasilnya sedang diambil. */
export function TombolCari({ teks, gaya }: { teks: string; gaya?: "utama" | "biasa" }) {
  const { pending } = useFormStatus();
  return (
    <Tombol type="submit" gaya={gaya}>
      {pending ? "Memuat..." : teks}
    </Tombol>
  );
}

/** Teks di dalam Link. Berubah selama halaman tujuannya sedang diambil. */
export function TeksTautan({ teks }: { teks: string }) {
  const { pending } = useLinkStatus();
  return pending ? "Memuat..." : teks;
}
