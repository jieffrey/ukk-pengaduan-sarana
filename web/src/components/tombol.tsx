import type { ComponentProps } from "react";

const GAYA = {
  utama: "bg-utama text-permukaan hover:bg-utama-gelap",
  biasa: "border border-garis-tegas bg-permukaan text-teks hover:bg-utama-muda",
  bahaya: "border border-bahaya bg-permukaan text-bahaya hover:bg-bahaya-muda",
};

/**
 * Kelas tampilan tombol, untuk tautan yang harus terlihat seperti tombol.
 * Input: gaya tombol. Output: daftar kelas.
 */
export function kelasTombol(gaya: keyof typeof GAYA): string {
  return `inline-flex min-h-11 items-center justify-center rounded-md px-4 py-2 font-semibold disabled:cursor-not-allowed disabled:opacity-60 ${GAYA[gaya]}`;
}

type Props = ComponentProps<"button"> & { gaya?: keyof typeof GAYA };

/** Tombol standar. `gaya` utama dipakai sekali per form, untuk aksi terpentingnya. */
export function Tombol({ gaya = "biasa", type = "button", className = "", ...sisa }: Props) {
  return <button type={type} className={`${kelasTombol(gaya)} ${className}`} {...sisa} />;
}
