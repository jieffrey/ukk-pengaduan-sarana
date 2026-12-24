"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { kirim, pesanError } from "@/lib/api-browser";
import { PesanGagal } from "./pesan";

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
    <Dialog open onOpenChange={(terbuka) => !terbuka && tutup()}>
      <DialogContent judul={`Hapus ${nama}?`}>
        <div className="space-y-4">
          <p>Data yang dihapus tidak bisa dikembalikan.</p>
          <PesanGagal pesan={gagal} />
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="outline" onClick={tutup}>
              Batal
            </Button>
            <Button variant="destructive" onClick={hapus} disabled={memproses}>
              {memproses ? "Menghapus..." : "Hapus"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
