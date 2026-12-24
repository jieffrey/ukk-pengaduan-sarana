"use client";

import { cn } from "cn";
import { useState } from "react";
import { PetakRuangan } from "@/components/petak-ruangan";

const JUMLAH_AWAL = 4;

/** Contoh laporan yang bisa didukung. Tombolnya bekerja, tapi tidak ada yang terkirim. */
export function SayaJuga() {
  const [ikut, setIkut] = useState(false);
  const jumlah = JUMLAH_AWAL + (ikut ? 1 : 0);

  return (
    <section className="relative bg-menunggu px-[5vw] py-24 lg:py-40">
      <h2 className="max-w-[11em] text-[clamp(2.5rem,7vw,5.5rem)] text-balance leading-[1.05] font-bold tracking-[-0.03em]">
        AC yang sama tidak perlu dilaporkan lima kali.
      </h2>
      <div className="mt-10 grid gap-x-12 gap-y-6 lg:mt-16 lg:grid-cols-[5fr_7fr] lg:items-center">
        <p className="max-w-[26rem] text-base text-pretty leading-[1.55] lg:text-lg">
          Kalau sudah ada yang lapor, tekan Saya juga. Petugas melihat berapa siswa yang mengalami
          hal yang sama.
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-4 rounded-xl bg-permukaan p-4 lg:p-6">
          <PetakRuangan label="9" className="bg-menunggu-muda text-menunggu-teks" />
          <div className="min-w-40 grow">
            <p className="text-lg font-semibold">AC di Ruang 9</p>
            <p role="status" className="text-base text-redup">
              Dialami{" "}
              <strong key={jumlah} className="inline-block animate-naik font-bold text-teks">
                {jumlah} siswa
              </strong>
            </p>
          </div>
          <button
            type="button"
            aria-pressed={ikut}
            onClick={() => setIkut(!ikut)}
            className={cn(
              "min-h-13 w-full shrink-0 rounded-full border px-6 text-base font-semibold transition-colors duration-200 sm:w-auto",
              ikut
                ? "border-teks bg-teks text-permukaan"
                : "border-garis-isian hover:bg-latar active:bg-lembut",
            )}
          >
            {ikut ? "Sudah ikut" : "Saya juga"}
          </button>
        </div>
      </div>
    </section>
  );
}
