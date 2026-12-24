import type { Metadata } from "next";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { FormAspirasi } from "@/features/aspirasi/form-aspirasi";
import { ambil } from "@/lib/api-server";
import type { Gedung, Kategori } from "@/lib/tipe";

export const metadata: Metadata = { title: "Kirim aspirasi" };

async function FormDenganPilihan() {
  const [kategori, gedung] = await Promise.all([
    ambil<{ data: Kategori[] }>("/kategori"),
    ambil<{ data: Gedung[] }>("/ruangan"),
  ]);
  if (kategori.data.length === 0) {
    return <p>Aspirasi belum bisa dikirim karena belum ada kategori. Hubungi petugas sarana.</p>;
  }
  return <FormAspirasi daftarKategori={kategori.data} daftarGedung={gedung.data} />;
}

/** Halaman form kirim aspirasi. */
export default function HalamanKirim() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Kirim aspirasi</h1>
      <Suspense fallback={<Memuat />}>
        <FormDenganPilihan />
      </Suspense>
    </>
  );
}
