"use client";

import { cn } from "cn";
import type { ReactNode } from "react";
import { PesanGagal } from "@/components/pesan";
import { PetakRuangan } from "@/components/petak-ruangan";
import { TULISAN_STATUS } from "@/lib/format";
import type { AspirasiSekitar } from "@/lib/tipe";
import { useDukungan } from "./use-dukungan";

type PropsTombol = { ikut: boolean; tekan: () => void; children: ReactNode };

function TombolDukung({ ikut, tekan, children }: PropsTombol) {
  return (
    <button
      type="button"
      aria-pressed={ikut}
      onClick={tekan}
      className={cn(
        "min-h-11 shrink-0 rounded-full border px-3.5 text-[13px] font-semibold whitespace-nowrap transition-colors duration-150",
        ikut ? "border-teks bg-teks text-permukaan" : "border-garis-isian hover:bg-latar",
      )}
    >
      {children}
    </button>
  );
}

/** Satu aspirasi siswa lain di beranda, dengan tombol Saya juga dan jumlahnya. */
export function BarisSekitar({ aspirasi }: { aspirasi: AspirasiSekitar }) {
  const { jumlah, ikut, gagal, tekan } = useDukungan(aspirasi);
  const ruangan = aspirasi.nama_ruangan ?? aspirasi.lokasi;
  return (
    <li className="space-y-2 border-b py-2.25 md:last:border-0 md:last:pb-0">
      <div className="flex items-center gap-3">
        <PetakRuangan
          label={aspirasi.label_ruangan}
          className={
            aspirasi.status === "Menunggu"
              ? "bg-menunggu-muda text-menunggu-teks"
              : "bg-proses-muda text-proses-teks"
          }
        />
        <div className="min-w-0 grow">
          <p>
            <strong className="font-semibold">{aspirasi.ket_kategori}</strong>
            <span className="sr-only"> di {ruangan}</span>
            <span className="text-[13px] text-redup">
              , {TULISAN_STATUS[aspirasi.status].toLowerCase()}
            </span>
          </p>
          <p className="line-clamp-1 text-[13px] text-redup wrap-anywhere">{aspirasi.ket}</p>
        </div>
        <TombolDukung ikut={ikut} tekan={tekan}>
          {ikut ? "Ikut" : "Saya juga"} {jumlah}
          <span className="sr-only">
            , {aspirasi.ket_kategori} di {ruangan}
          </span>
        </TombolDukung>
      </div>
      <PesanGagal pesan={gagal} />
    </li>
  );
}

/** Satu aspirasi siswa lain di lembar bawah denah. Nama ruangannya sudah ada di judul lembar. */
export function BarisRuangan({ aspirasi }: { aspirasi: AspirasiSekitar }) {
  const { jumlah, ikut, gagal, tekan } = useDukungan(aspirasi);
  return (
    <li className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="min-w-0 grow">
          <p>
            <strong className="font-semibold">{aspirasi.ket_kategori}</strong>, sudah dilaporkan{" "}
            {jumlah + 1} siswa
          </p>
          <p className="line-clamp-2 text-[13px] text-redup wrap-anywhere">{aspirasi.ket}</p>
        </div>
        <TombolDukung ikut={ikut} tekan={tekan}>
          {ikut ? "Sudah ikut" : "Saya juga"}
          <span className="sr-only">, {aspirasi.ket_kategori}</span>
        </TombolDukung>
      </div>
      <PesanGagal pesan={gagal} />
    </li>
  );
}
