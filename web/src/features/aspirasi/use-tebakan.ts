import { useEffect, useState } from "react";
import { kirim } from "@/lib/api-browser";
import type { Kategori } from "@/lib/tipe";

/**
 * Menebak kategori tiap kali fotonya berganti. Tebakan untuk foto sebelumnya dibatalkan.
 * Input: foto, atau null. Output: kategori hasil tebakan (null kalau tidak ada), dan apakah tebakannya
 * masih ditunggu.
 */
export function useTebakan(foto: File | null) {
  const [tebakan, setTebakan] = useState<Kategori | null>(null);
  const [menunggu, setMenunggu] = useState(false);

  useEffect(() => {
    if (!foto) return;
    const pembatal = new AbortController();
    const isi = new FormData();
    isi.set("foto", foto);

    setMenunggu(true);
    kirim<Kategori | null>("POST", "/tebakan", isi, pembatal.signal)
      // Tebakan hanya bantuan, jadi kalau gagal siswa cukup memilih sendiri tanpa pesan error.
      .catch(() => null)
      .then((hasil) => {
        if (pembatal.signal.aborted) return;
        setTebakan(hasil);
        setMenunggu(false);
      });

    // Dijalankan saat fotonya diganti atau dihapus.
    return () => {
      pembatal.abort();
      setTebakan(null);
      setMenunggu(false);
    };
  }, [foto]);

  return { tebakan, menunggu };
}
