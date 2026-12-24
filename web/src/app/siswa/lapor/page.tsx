import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { buttonVariants } from "@/components/ui/button";
import { FormLapor } from "@/features/aspirasi/form-lapor";
import { alamatDenah } from "@/features/denah/pilihan";
import { ambil } from "@/lib/api-server";
import type { Gedung, Kategori } from "@/lib/tipe";

export const metadata: Metadata = { title: "Lapor" };

type Props = { searchParams: Promise<{ ruangan?: string | string[] }> };

function Judul({ teks, kembali }: { teks: string; kembali: string }) {
  return (
    <div className="-ml-2.5 flex items-center gap-1">
      <Link
        href={kembali}
        aria-label="Ganti ruangan"
        className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-lembut"
      >
        <ChevronLeft aria-hidden="true" className="size-6" />
      </Link>
      <h1 className="min-w-0 text-lg font-semibold wrap-anywhere">{teks}</h1>
    </div>
  );
}

async function Isi({ searchParams }: Props) {
  const [kategori, gedung, params] = await Promise.all([
    ambil<{ data: Kategori[] }>("/kategori"),
    ambil<{ data: Gedung[] }>("/ruangan"),
    searchParams,
  ]);
  const ruangan = gedung.data
    .flatMap((g) => g.ruangan.map((r) => ({ ...r, id_gedung: g.id_gedung })))
    .find((r) => r.id_ruangan === Number(params.ruangan) && r.nama);

  if (!ruangan) {
    return (
      <>
        <Judul teks="Lapor" kembali="/siswa/denah" />
        <p>Pilih dulu ruangannya di denah.</p>
        <Link href="/siswa/denah" className={buttonVariants({ className: "self-start" })}>
          Buka denah
        </Link>
      </>
    );
  }
  return (
    <>
      <Judul
        teks={`Lapor, ${ruangan.nama}`}
        kembali={alamatDenah("/siswa/denah", ruangan.id_gedung, ruangan.lantai, ruangan.id_ruangan)}
      />
      {kategori.data.length === 0 ? (
        <p>Kamu belum bisa melapor karena belum ada kategori. Beri tahu petugas sarana.</p>
      ) : (
        <FormLapor idRuangan={ruangan.id_ruangan} daftarKategori={kategori.data} />
      )}
    </>
  );
}

/** Halaman lapor. Input: id ruangan dari alamat, yang dipilih di denah. */
export default function HalamanLapor({ searchParams }: Props) {
  return (
    <Suspense fallback={<Memuat />}>
      <Isi searchParams={searchParams} />
    </Suspense>
  );
}
