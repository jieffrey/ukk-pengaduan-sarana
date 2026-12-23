"use client";

import { type FormEvent, useState } from "react";
import { Dialog } from "@/components/dialog";
import { IsianTeks } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { Tombol } from "@/components/tombol";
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
    <Dialog judul={siswa ? "Ubah siswa" : "Tambah siswa"} tutup={tutup}>
      <form onSubmit={simpan} className="space-y-4">
        {siswa ? (
          <p>NIS {siswa.nis}</p>
        ) : (
          <IsianTeks
            label="NIS"
            petunjuk="Hanya angka, maksimal 10 digit."
            name="nis"
            inputMode="numeric"
            pattern="[0-9]{1,10}"
            title="Hanya angka, maksimal 10 digit"
            maxLength={10}
            autoComplete="off"
            required
          />
        )}
        <IsianTeks
          label="Nama"
          name="nama"
          defaultValue={siswa?.nama}
          maxLength={100}
          autoComplete="off"
          required
        />
        <IsianTeks
          label="Kelas"
          petunjuk="Contoh: XII RPL 1"
          name="kelas"
          defaultValue={siswa?.kelas}
          maxLength={10}
          autoComplete="off"
          required
        />
        <IsianTeks
          label={siswa ? "Password baru (opsional)" : "Password"}
          petunjuk={
            siswa ? "Kosongkan kalau tidak diganti. Minimal 8 karakter." : "Minimal 8 karakter."
          }
          name="password"
          type="password"
          minLength={8}
          maxLength={100}
          autoComplete="new-password"
          required={!siswa}
        />
        <PesanGagal pesan={gagal} />
        <div className="flex flex-wrap justify-end gap-3">
          <Tombol onClick={tutup}>Batal</Tombol>
          <Tombol type="submit" gaya="utama" disabled={memproses}>
            {memproses ? "Menyimpan..." : "Simpan siswa"}
          </Tombol>
        </div>
      </form>
    </Dialog>
  );
}
