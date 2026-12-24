"use client";

import { useEffect } from "react";
import { kirim } from "@/lib/api-browser";

/** Menandai semua kabar sudah dibaca saat halaman kabar terbuka. */
export function TandaiDibaca() {
  useEffect(() => {
    // Kalau gagal, titik di loncengnya tetap ada dan dicoba lagi saat halaman ini dibuka lagi.
    kirim("POST", "/kabar/dibaca").catch(() => {});
  }, []);
  return null;
}
