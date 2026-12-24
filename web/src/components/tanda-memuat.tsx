"use client";

import { useLinkStatus } from "next/link";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

/** Tombol submit untuk form pencarian. Teksnya berubah selama hasilnya sedang diambil. */
export function TombolCari({ teks }: { teks: string }) {
  const { pending } = useFormStatus();
  return <Button type="submit">{pending ? "Memuat..." : teks}</Button>;
}

/** Teks di dalam Link. Berubah selama halaman tujuannya sedang diambil. */
export function TeksTautan({ teks }: { teks: string }) {
  const { pending } = useLinkStatus();
  return pending ? "Memuat..." : teks;
}
