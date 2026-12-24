import { useEffect, useState } from "react";
import { panggil } from "@/lib/api";
import { berkasFoto } from "@/lib/foto";
import type { Kategori } from "@/lib/tipe";

async function mintaTebakan(foto: string): Promise<Kategori | null> {
  const isi = new FormData();
  isi.append("foto", await berkasFoto(foto), "foto.jpg");
  const { data } = await panggil<{ data: Kategori | null }>("POST", "/tebakan", isi);
  return data;
}

/**
 * Menebak kategori tiap kali fotonya berganti. Tebakan untuk foto sebelumnya diabaikan.
 * Input: alamat foto yang sudah dikecilkan, atau null. Output: kategori hasil tebakan (null kalau
 * tidak ada), dan apakah tebakannya masih ditunggu.
 */
export function useTebakan(foto: string | null) {
  const [tebakan, setTebakan] = useState<Kategori | null>(null);
  const [menunggu, setMenunggu] = useState(false);

  useEffect(() => {
    if (!foto) return;
    let batal = false;

    setMenunggu(true);
    mintaTebakan(foto)
      // Tebakan hanya bantuan, jadi kalau gagal siswa cukup memilih sendiri tanpa pesan error.
      .catch(() => null)
      .then((hasil) => {
        if (batal) return;
        setTebakan(hasil);
        setMenunggu(false);
      });

    // Dijalankan saat fotonya diganti atau dihapus.
    return () => {
      batal = true;
      setTebakan(null);
      setMenunggu(false);
    };
  }, [foto]);

  return { tebakan, menunggu };
}
