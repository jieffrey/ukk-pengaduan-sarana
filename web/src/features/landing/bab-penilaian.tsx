"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Bab } from "./bab";

const TOMBOL =
  "min-h-13 px-5 text-[15px] font-semibold aria-pressed:border-teks aria-pressed:bg-teks aria-pressed:text-permukaan";

type Penilaian = "beres" | "rusak" | null;

/** Bab terakhir. Pilihan siswa menentukan warna ruangan dan bidangnya, sama seperti di aplikasi. */
export function BabPenilaian() {
  const [penilaian, setPenilaian] = useState<Penilaian>(null);
  const rusak = penilaian === "rusak";

  return (
    <Bab
      judul="Kamu yang memastikan."
      bidang={rusak ? "bg-menunggu" : "bg-latar"}
      alas={rusak ? "fill-menunggu-muda" : "fill-lembut"}
      status={rusak ? "Menunggu" : null}
      terangkat={penilaian !== "beres"}
      namaDenah={
        rusak ? "Denah lantai 3. Ruang 22 kuning lagi." : "Denah lantai 3. Ruang 22 putih lagi."
      }
    >
      <p>
        Cek ruangannya setelah diperbaiki. Kalau pilih Masih rusak, laporannya kembali ke petugas.
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <Button
          variant={rusak ? "outline" : "default"}
          aria-pressed={penilaian === "beres"}
          onClick={() => setPenilaian("beres")}
          className={TOMBOL}
        >
          Sudah beres
        </Button>
        <Button
          variant="outline"
          aria-pressed={rusak}
          onClick={() => setPenilaian("rusak")}
          className={TOMBOL}
        >
          Masih rusak
        </Button>
      </div>
      <p role="status" className="mt-4 min-h-[3.1em] font-medium">
        {penilaian === "beres" && "Laporannya ditutup, dan Ruang 22 aman lagi."}
        {rusak && "Ruang 22 kuning lagi, menunggu petugas."}
      </p>
    </Bab>
  );
}
