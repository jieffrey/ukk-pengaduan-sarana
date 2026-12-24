"use client";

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

/**
 * Isian foto dengan pratinjau. Filenya ikut terkirim bersama form lewat nama "foto".
 * Foto yang tidak memenuhi syarat langsung dikeluarkan dari form.
 */
export function PilihFoto() {
  const input = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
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
    setFile(null);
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
    setFile(dipilih);
  }

  return (
    <div className="space-y-2">
      <label className="block">
        <span className="mb-1 block font-semibold">Foto (opsional)</span>
        <input
          ref={input}
          type="file"
          name="foto"
          accept={TIPE_FOTO.join(",")}
          onChange={pilih}
          className="block w-full text-sm file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-md file:border file:border-solid file:border-garis-isian file:bg-permukaan file:px-4 file:font-semibold file:text-teks"
        />
        <span className="mt-1 block text-sm text-redup">JPG, PNG, atau WebP, maksimal 8 MB.</span>
      </label>
      <PesanGagal pesan={gagal} />
      {pratinjau && (
        <div className="space-y-2">
          <div className="relative h-60 rounded-md border border-garis bg-permukaan">
            <Image
              src={pratinjau}
              alt="Pratinjau foto yang dipilih"
              fill
              unoptimized
              className="object-contain"
            />
          </div>
          <Button variant="outline" onClick={hapus}>
            Hapus foto
          </Button>
        </div>
      )}
    </div>
  );
}
