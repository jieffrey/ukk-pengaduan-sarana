"use client";

import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { kirim, pesanError } from "@/lib/api-browser";
import type { Siswa } from "@/lib/tipe";

type Props = {
  /** Siswa yang diubah, atau null untuk menambah baru. */
  siswa: Siswa | null;
  tutup: () => void;
  selesai: (pesan: string) => void;
};

/** Dialog tambah dan ubah siswa. NIS tidak bisa diubah karena menjadi kunci di tabel lain. */
export function FormSiswa({ siswa, tutup, selesai }: Props) {
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  async function simpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isi = Object.fromEntries(new FormData(event.currentTarget));
    setGagal(null);
    setMemproses(true);
    try {
      const hasil = siswa
        ? await kirim<Siswa>("PUT", `/siswa/${siswa.nis}`, isi)
        : await kirim<Siswa>("POST", "/siswa", isi);
      selesai(`Data ${hasil.nama} disimpan.`);
    } catch (error) {
      setGagal(pesanError(error));
      setMemproses(false);
    }
  }

  return (
    <Dialog open onOpenChange={(terbuka) => !terbuka && tutup()}>
      <DialogContent judul={siswa ? "Ubah siswa" : "Tambah siswa"}>
        <form onSubmit={simpan} className="space-y-4">
          {siswa ? (
            <p>NIS {siswa.nis}</p>
          ) : (
            <Isian label="NIS" petunjuk="Hanya angka, maksimal 10 digit.">
              <Input
                name="nis"
                inputMode="numeric"
                pattern="[0-9]{1,10}"
                title="Hanya angka, maksimal 10 digit"
                maxLength={10}
                autoComplete="off"
                required
              />
            </Isian>
          )}
          <Isian label="Nama">
            <Input
              name="nama"
              defaultValue={siswa?.nama}
              maxLength={100}
              autoComplete="off"
              required
            />
          </Isian>
          <Isian label="Kelas" petunjuk="Contoh: XII RPL 1">
            <Input
              name="kelas"
              defaultValue={siswa?.kelas}
              maxLength={10}
              autoComplete="off"
              required
            />
          </Isian>
          <Isian
            label={siswa ? "Password baru (opsional)" : "Password"}
            petunjuk={
              siswa ? "Kosongkan kalau tidak diganti. Minimal 8 karakter." : "Minimal 8 karakter."
            }
          >
            <Input
              name="password"
              type="password"
              minLength={8}
              maxLength={100}
              autoComplete="new-password"
              required={!siswa}
            />
          </Isian>
          <Isian
            label="Kartu (opsional)"
            petunjuk="Nomornya muncul di menu Panel setelah kartunya ditempelkan. Contoh: 01:02:03:04"
          >
            <Input
              name="uid_kartu"
              defaultValue={siswa?.uid_kartu ?? ""}
              maxLength={29}
              autoComplete="off"
            />
          </Isian>
          <PesanGagal pesan={gagal} />
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="outline" onClick={tutup}>
              Batal
            </Button>
            <Button type="submit" disabled={memproses}>
              {memproses ? "Menyimpan..." : "Simpan siswa"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
