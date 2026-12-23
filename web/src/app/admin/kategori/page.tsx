import type { Metadata } from "next";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { KelolaKategori } from "@/features/kategori/kelola-kategori";
import { ambil } from "@/lib/api-server";
import type { Kategori } from "@/lib/tipe";

export const metadata: Metadata = { title: "Kategori" };

async function Isi() {
  const { data } = await ambil<{ data: Kategori[] }>("/kategori");
  return <KelolaKategori daftar={data} />;
}

/** Halaman kelola kategori. */
export default function HalamanKategori() {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Kategori</h1>
      <Suspense fallback={<Memuat />}>
        <Isi />
      </Suspense>
    </>
  );
}
