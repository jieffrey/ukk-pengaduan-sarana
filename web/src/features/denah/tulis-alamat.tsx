"use client";

import { useEffect } from "react";

/**
 * Menulis ruangan pilihan awal ke alamat, tanpa memuat ulang halaman. Tanpa ini, pilihannya bisa
 * berpindah saat data diperbarui, dan umpan balik yang sedang diketik ikut hilang.
 */
export function TulisAlamat({ alamat }: { alamat: string }) {
  useEffect(() => window.history.replaceState(null, "", alamat), [alamat]);
  return null;
}
