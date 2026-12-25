"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Props = {
  teks: string;
  /** Nama isinya untuk pembaca layar, misalnya "kunci". */
  nama: string;
};

/** Teks yang harus sama persis, misalnya kunci, dengan tombol salin di sebelahnya. */
export function TeksSalin({ teks, nama }: Props) {
  const isi = useRef<HTMLElement>(null);
  const [pesan, setPesan] = useState<string | null>(null);

  function salin() {
    // navigator.clipboard hanya ada di HTTPS dan localhost, sedangkan web ini bisa dibuka lewat
    // alamat IP. Jadi teksnya dipilih dulu, lalu disalin dengan perintah salin bawaan browser.
    if (isi.current) window.getSelection()?.selectAllChildren(isi.current);
    setPesan(document.execCommand("copy") ? "Tersalin." : "Tekan Ctrl+C untuk menyalin.");
  }

  return (
    <span className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
      <code ref={isi} className="min-w-0 wrap-anywhere">
        {teks}
      </code>
      <Button variant="outline" aria-label={`Salin ${nama}`} onClick={salin}>
        Salin
      </Button>
      <span role="status">{pesan}</span>
    </span>
  );
}
