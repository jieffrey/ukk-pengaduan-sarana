"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";

/** Tombol untuk mengambil ulang data halaman tanpa memuat ulang browser. */
export function TombolMuatUlang() {
  const router = useRouter();
  const [memuat, mulai] = useTransition();
  return (
    <Button variant="outline" disabled={memuat} onClick={() => mulai(() => router.refresh())}>
      {memuat ? "Memuat..." : "Coba lagi"}
    </Button>
  );
}
