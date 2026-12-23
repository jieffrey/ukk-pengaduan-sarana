"use client";

import { useState } from "react";
import { Tombol } from "@/components/tombol";
import { kirim, pesanError } from "@/lib/api-browser";

/** Tombol logout. */
export function TombolKeluar() {
  const [memproses, setMemproses] = useState(false);

  async function keluar() {
    setMemproses(true);
    try {
      await kirim("POST", "/auth/logout");
      // Halaman dimuat ulang penuh, supaya data akun ini tidak tertinggal di memori browser.
      window.location.assign("/login");
    } catch (error) {
      window.alert(pesanError(error));
      setMemproses(false);
    }
  }

  return (
    <Tombol onClick={keluar} disabled={memproses}>
      Keluar
    </Tombol>
  );
}
