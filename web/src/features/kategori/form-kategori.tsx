"use client";

import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { kirim, pesanError } from "@/lib/api-browser";
import type { Kategori } from "@/lib/tipe";

type Props = {
  /** Kategori yang diubah, atau null untuk menambah baru. */
  kategori: Kategori | null;
  tutup: () => void;
  selesai: (pesan: string) => void;
};

/** Dialog tambah dan ubah kategori. `selesai` dipanggil setelah tersimpan. */
export function FormKategori({ kategori, tutup, selesai }: Props) {
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  async function simpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isi = Object.fromEntries(new FormData(event.currentTarget));
    setGagal(null);
    setMemproses(true);
    try {
      const hasil = kategori
        ? await kirim<Kategori>("PUT", `/kategori/${kategori.id_kategori}`, isi)
        : await kirim<Kategori>("POST", "/kategori", isi);
      selesai(`Kategori ${hasil.ket_kategori} disimpan.`);
    } catch (error) {
      setGagal(pesanError(error));
      setMemproses(false);
    }
  }

  return (
    <Dialog open onOpenChange={(terbuka) => !terbuka && tutup()}>
      <DialogContent judul={kategori ? "Ubah kategori" : "Tambah kategori"}>
        <form onSubmit={simpan} className="space-y-4">
          <Isian label="Nama kategori">
            <Input
              name="ket_kategori"
              defaultValue={kategori?.ket_kategori}
              maxLength={30}
              required
            />
          </Isian>
          <PesanGagal pesan={gagal} />
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="outline" onClick={tutup}>
              Batal
            </Button>
            <Button type="submit" disabled={memproses}>
              {memproses ? "Menyimpan..." : "Simpan kategori"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
