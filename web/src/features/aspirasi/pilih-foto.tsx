"use client";

import { Camera } from "lucide-react";
import Image from "next/image";
import { type ChangeEvent, useEffect, useRef, useState } from "react";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";

const TIPE_FOTO = ["image/jpeg", "image/png", "image/webp"];
const UKURAN_MAKS = 8 * 1024 * 1024;

function periksaFoto(file: File): string | null {
  // Browser juga mengirim file 0 byte saat tidak ada foto, jadi backend tidak bisa membedakannya.
  if (file.size === 0) return "File foto ini kosong atau rusak. Pilih foto lain.";
  if (!TIPE_FOTO.includes(file.type)) return "Foto harus berupa file JPG, PNG, atau WebP.";
  if (file.size > UKURAN_MAKS) {
    const ukuran = (file.size / 1024 / 1024).toLocaleString("id-ID", { maximumFractionDigits: 1 });
    return `Ukuran foto ${ukuran} MB, maksimal 8 MB. Pilih foto yang lebih kecil.`;
  }
  return null;
}

type Props = { file: File | null; ubah: (file: File | null) => void };

/**
 * Isian foto dengan pratinjau. Filenya ikut terkirim bersama form lewat nama "foto".
 * Foto yang tidak memenuhi syarat langsung dikeluarkan dari form.
 */
export function PilihFoto({ file, ubah }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const [pratinjau, setPratinjau] = useState<string | null>(null);
  const [gagal, setGagal] = useState<string | null>(null);

  // Alamat blob memakai memori sampai dilepas. Dibuat di dalam efek, supaya dibuat lagi saat siswa
  // pindah halaman lalu kembali, karena Next.js menyimpan halaman ini di memori.
  useEffect(() => {
    if (!file) return;
    const alamat = URL.createObjectURL(file);
    setPratinjau(alamat);
    return () => {
      URL.revokeObjectURL(alamat);
      setPratinjau(null);
    };
  }, [file]);

  function kosongkan() {
    if (input.current) input.current.value = "";
    ubah(null);
  }

  function hapus() {
    kosongkan();
    // Tombol Hapus ikut hilang, jadi fokus keyboard dikembalikan ke isian foto.
    input.current?.focus();
  }

  function pilih(event: ChangeEvent<HTMLInputElement>) {
    const dipilih = event.target.files?.[0];
    const masalah = dipilih ? periksaFoto(dipilih) : null;
    setGagal(masalah);
    if (!dipilih || masalah) {
      kosongkan();
      return;
    }
    ubah(dipilih);
  }

  return (
    <div className="space-y-2">
      <label className="relative grid h-67.5 lg:h-85 cursor-pointer place-items-center overflow-hidden rounded-xl bg-lembut px-6 text-center has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-aksi">
        <input
          ref={input}
          type="file"
          name="foto"
          accept={TIPE_FOTO.join(",")}
          onChange={pilih}
          className="sr-only"
        />
        <span>
          <Camera aria-hidden="true" className="mx-auto mb-1.5 size-7" />
          <span className="block font-semibold">{file ? "Ganti foto" : "Tambah foto"}</span>
          <span className="block text-[13px] text-redup">
            Boleh dikosongkan. JPG, PNG, atau WebP, maksimal 8 MB.
          </span>
        </span>
        {pratinjau && (
          <Image
            src={pratinjau}
            alt="Pratinjau foto yang dipilih"
            fill
            unoptimized
            className="bg-lembut object-contain"
          />
        )}
      </label>
      <PesanGagal pesan={gagal} />
      {file && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] text-redup">Tekan fotonya untuk mengganti.</p>
          <Button variant="outline" onClick={hapus}>
            Hapus foto
          </Button>
        </div>
      )}
    </div>
  );
}
