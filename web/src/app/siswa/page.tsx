import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { bacaHalaman, PindahHalaman } from "@/components/pindah-halaman";
import { buttonVariants } from "@/components/ui/button";
import { JejakRingkas } from "@/features/aspirasi/jejak";
import { ambil } from "@/lib/api-server";
import { formatTanggal } from "@/lib/format";
import type { DaftarAspirasi } from "@/lib/tipe";

export const metadata: Metadata = { title: "Aspirasi saya" };

type Props = { searchParams: Promise<{ halaman?: string | string[] }> };

async function Daftar({ searchParams }: Props) {
  const halaman = bacaHalaman((await searchParams).halaman);
  const { data, meta } = await ambil<DaftarAspirasi>(`/aspirasi/saya?halaman=${halaman}`);

  if (data.length === 0) {
    return (
      <div className="space-y-4">
        <p>
          {meta.total === 0
            ? "Belum ada aspirasi. Laporkan sarana yang rusak supaya bisa ditangani petugas."
            : "Tidak ada aspirasi di halaman ini."}
        </p>
        <Link href={meta.total === 0 ? "/siswa/kirim" : "/siswa"} className={buttonVariants()}>
          {meta.total === 0 ? "Kirim aspirasi" : "Buka halaman pertama"}
        </Link>
      </div>
    );
  }

  return (
    <>
      <ul className="divide-y divide-garis border-y border-garis">
        {data.map((aspirasi) => (
          <li key={aspirasi.id_aspirasi}>
            <Link
              href={`/siswa/aspirasi/${aspirasi.id_aspirasi}`}
              className="block space-y-1 px-1 py-4 hover:bg-aksi-muda"
            >
              <span className="block font-bold">
                {aspirasi.ket_kategori}, {aspirasi.lokasi}
              </span>
              <span className="line-clamp-2">{aspirasi.ket}</span>
              <span className="flex flex-wrap items-center justify-between gap-x-4 pt-1 text-sm">
                <JejakRingkas status={aspirasi.status} />
                <span className="text-redup">{formatTanggal(aspirasi.dibuat_pada)}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <PindahHalaman meta={meta} buatHref={(nomor) => `/siswa?halaman=${nomor}`} />
    </>
  );
}

/** Daftar aspirasi milik siswa. Input: nomor halaman dari alamat. */
export default function HalamanSiswa({ searchParams }: Props) {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Aspirasi saya</h1>
      <Suspense fallback={<Memuat />}>
        <Daftar searchParams={searchParams} />
      </Suspense>
    </>
  );
}
