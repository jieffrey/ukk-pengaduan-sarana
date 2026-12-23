"use client";

import { useState } from "react";
import { kirim, pesanError } from "@/lib/api-browser";
import { Dialog } from "./dialog";
import { PesanGagal } from "./pesan";
import { Tombol } from "./tombol";

type Props = {
  nama: string;
  /** Path API data yang dihapus, misalnya "/kategori/3". */
  path: string;
  tutup: () => void;
  selesai: (pesan: string) => void;
};

/** Dialog konfirmasi sebelum menghapus. `selesai` dipanggil setelah data benar-benar terhapus. */
export function KonfirmasiHapus({ nama, path, tutup, selesai }: Props) {
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  async function hapus() {
    setGagal(null);
    setMemproses(true);
    try {
      await kirim("DELETE", path);
      selesai(`${nama} dihapus.`);
    } catch (error) {
      setGagal(pesanError(error));
      setMemproses(false);
    }
  }

  return (
    <Dialog judul={`Hapus ${nama}?`} tutup={tutup}>
      <div className="space-y-4">
        <p>Data yang dihapus tidak bisa dikembalikan.</p>
        <PesanGagal pesan={gagal} />
        <div className="flex flex-wrap justify-end gap-3">
          <Tombol onClick={tutup}>Batal</Tombol>
          <Tombol gaya="bahaya" onClick={hapus} disabled={memproses}>
            {memproses ? "Menghapus..." : "Hapus"}
          </Tombol>
        </div>
      </div>
    </Dialog>
  );
}
