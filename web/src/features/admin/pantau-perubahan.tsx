"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const JEDA = 10_000;

async function ambilPenanda(): Promise<string | null> {
  try {
    const res = await fetch("/api/v1/aspirasi/penanda");
    const { data } = (await res.json()) as { data: { penanda: string } };
    return data.penanda;
  } catch {
    // Backend mati atau sesi habis. Dicoba lagi di putaran berikutnya.
    return null;
  }
}

/**
 * Memeriksa tiap 10 detik apakah ada aspirasi yang baru atau berubah. Kalau ada, data halaman
 * diambil ulang. router.refresh() tidak mengosongkan isian, jadi teks yang sedang diketik tetap ada.
 */
export function PantauPerubahan() {
  const router = useRouter();

  useEffect(() => {
    let terakhir: string | null = null;

    async function periksa() {
      if (document.hidden) return;
      const penanda = await ambilPenanda();
      if (penanda === null) return;
      if (terakhir !== null && penanda !== terakhir) router.refresh();
      terakhir = penanda;
    }

    periksa();
    const pengatur = setInterval(periksa, JEDA);
    // Begitu tab dibuka lagi, langsung diperiksa tanpa menunggu putaran berikutnya.
    document.addEventListener("visibilitychange", periksa);
    return () => {
      clearInterval(pengatur);
      document.removeEventListener("visibilitychange", periksa);
    };
  }, [router]);

  return null;
}
