"use client";

import { type ReactNode, useId, useLayoutEffect, useRef } from "react";

type Props = { judul: string; tutup: () => void; children: ReactNode };

/**
 * Jendela dialog bawaan browser. Fokus keyboard tertahan di dalamnya dan tombol Esc menutupnya.
 * Input: judul, fungsi untuk menutup, dan isi. Tampilkan komponen ini hanya saat dialog dibuka.
 */
export function Dialog({ judul, tutup, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const idJudul = useId();

  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    // Ikut ditutup saat pindah halaman, supaya tidak terbuka lagi ketika kembali.
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={idJudul}
      onClose={(event) => {
        if (!event.currentTarget.open) tutup();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-lg border border-garis bg-permukaan p-5 text-teks backdrop:bg-teks/50"
    >
      <h2 id={idJudul} className="mb-4 text-xl font-bold break-words">
        {judul}
      </h2>
      {children}
    </dialog>
  );
}
