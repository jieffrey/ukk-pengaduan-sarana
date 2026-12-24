"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Mengambil ulang data saat halaman ini dibuka lagi, misalnya lewat tombol Back. Next.js menyimpan
 * halaman lama di memori, jadi tanpa ini dukungan dan kabar yang tampil bisa sudah tidak sesuai.
 */
export function MuatUlangSaatKembali() {
  const router = useRouter();
  const pernahTampil = useRef(false);

  useEffect(() => {
    if (pernahTampil.current) router.refresh();
    pernahTampil.current = true;
  }, [router]);

  return null;
}
