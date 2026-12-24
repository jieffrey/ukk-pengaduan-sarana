"use client";

import { useState } from "react";
import { RUANGAN_CONTOH } from "./denah-contoh";
import { GambarContoh } from "./gambar-contoh";
import gaya from "./layar.module.css";

/** Denah di layar pertama yang ruangannya bisa ditekan. Hanya contoh, tidak ada yang terkirim. */
export function DenahCoba() {
  const [dipilih, setDipilih] = useState<number | null>(null);
  const ruangan = RUANGAN_CONTOH.find((r) => r.id_ruangan === dipilih);

  return (
    <div className={gaya.panggung}>
      <div className={gaya.denah}>
        <GambarContoh
          nama="Denah contoh lantai 3. Tekan satu ruangan untuk mencobanya."
          dipilih={dipilih}
          status="Menunggu"
          alas="fill-tua-terang"
          tekan={(id) => setDipilih(id === dipilih ? null : id)}
          keterangan={
            ruangan && (
              <p className="text-xs lg:text-sm">
                <strong className="block text-sm font-semibold lg:text-base">{ruangan.nama}</strong>{" "}
                menunggu petugas
              </p>
            )
          }
        />
      </div>
      <p className={`${gaya.petunjuk} text-[15px] leading-snug font-medium noscript:hidden`}>
        {ruangan ? "Ini contoh, tidak terkirim" : "Coba tekan satu ruangan"}
      </p>
    </div>
  );
}
