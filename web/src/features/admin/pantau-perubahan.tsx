"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const JEDA = 10_000;

async function ambilBalasan(path: string): Promise<string | null> {
  try {
    const res = await fetch(`/api/v1${path}`);
    // Backend mati atau sesi habis. Dicoba lagi di putaran berikutnya.
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

/**
 * Memeriksa tiap 10 detik apakah balasan sebuah path API berubah. Kalau berubah, data halaman
 * diambil ulang. router.refresh() tidak mengosongkan isian, jadi teks yang sedang diketik tetap ada.
 * Input: path API, misalnya "/aspirasi/penanda".
 */
export function PantauPerubahan({ path }: { path: string }) {
  const router = useRouter();

  useEffect(() => {
    let terakhir: string | null = null;

    async function periksa() {
      if (document.hidden) return;
      const balasan = await ambilBalasan(path);
      if (balasan === null) return;
      if (terakhir !== null && balasan !== terakhir) router.refresh();
      terakhir = balasan;
    }

    periksa();
    const pengatur = setInterval(periksa, JEDA);
    // Begitu tab dibuka lagi, langsung diperiksa tanpa menunggu putaran berikutnya.
    document.addEventListener("visibilitychange", periksa);
    return () => {
      clearInterval(pengatur);
      document.removeEventListener("visibilitychange", periksa);
    };
  }, [router, path]);

  return null;
}
