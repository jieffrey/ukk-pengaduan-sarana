"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { TeksSalin } from "@/components/teks-salin";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { NativeSelect } from "@/components/ui/native-select";
import { kirim, pesanError } from "@/lib/api-browser";
import type { Gedung, Perangkat } from "@/lib/tipe";

type Props = {
  /** Panel yang kuncinya diganti, atau null untuk menambah baru. */
  panel: Perangkat | null;
  /** Pilihan ruangan untuk panel baru. */
  daftarGedung: Gedung[];
  tutup: () => void;
};

/**
 * Dialog tambah panel dan ganti kunci. Kuncinya tampil di dialog yang sama, dan hilang begitu
 * dialognya ditutup karena tidak disimpan di tempat lain.
 */
export function FormPerangkat({ panel, daftarGedung, tutup }: Props) {
  const router = useRouter();
  const [kunci, setKunci] = useState<string | null>(null);
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const aksi = panel ? "Ganti kunci" : "Tambah panel";

  async function simpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isi = Object.fromEntries(new FormData(event.currentTarget));
    const path = panel ? `/perangkat/${panel.id_perangkat}/kunci` : "/perangkat";
    setGagal(null);
    setMemproses(true);
    try {
      const hasil = await kirim<{ kunci: string }>("POST", path, isi);
      setKunci(hasil.kunci);
      router.refresh();
    } catch (error) {
      setGagal(pesanError(error));
      setMemproses(false);
    }
  }

  return (
    <Dialog open onOpenChange={(terbuka) => !terbuka && tutup()}>
      <DialogContent judul={kunci ? "Kunci panel" : aksi}>
        {kunci ? (
          <div className="space-y-4">
            <p>
              Salin kunci ini ke panelnya sekarang. Setelah dialog ini ditutup, kuncinya tidak bisa
              dilihat lagi. Kalau hilang, ganti dengan kunci baru.
            </p>
            <TeksSalin teks={kunci} nama="kunci" />
            <div className="flex justify-end">
              <Button onClick={tutup}>Selesai</Button>
            </div>
          </div>
        ) : (
          <form onSubmit={simpan} className="space-y-4">
            {panel ? (
              <p>
                Kunci lama panel {panel.nama_ruangan} langsung ditolak. Panelnya baru bisa dipakai
                lagi setelah diisi kunci yang baru.
              </p>
            ) : (
              <Isian label="Ruangan" petunjuk="Hanya ruangan yang belum punya panel.">
                <NativeSelect name="id_ruangan" defaultValue="" required>
                  <option value="" disabled>
                    Pilih ruangan
                  </option>
                  {daftarGedung.map((gedung) => (
                    <optgroup key={gedung.id_gedung} label={gedung.nama}>
                      {gedung.ruangan.map(({ id_ruangan, nama }) => (
                        <option key={id_ruangan} value={id_ruangan}>
                          {nama}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </NativeSelect>
              </Isian>
            )}
            <PesanGagal pesan={gagal} />
            <div className="flex flex-wrap justify-end gap-3">
              <Button variant="outline" onClick={tutup}>
                Batal
              </Button>
              <Button type="submit" disabled={memproses}>
                {memproses ? "Menyimpan..." : aksi}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
