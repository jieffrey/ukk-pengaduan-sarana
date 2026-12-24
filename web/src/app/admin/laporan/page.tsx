import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { Isian } from "@/components/isian";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { Memuat, PesanGagal } from "@/components/pesan";
import { TombolCari } from "@/components/tanda-memuat";
import { TautanKembali } from "@/components/tautan-kembali";
import { Input } from "@/components/ui/input";
import { LembarLaporan } from "@/features/laporan/lembar-laporan";
import { TombolCetak } from "@/features/laporan/tombol-cetak";
import { ambilAtauPesan } from "@/lib/api-server";
import { bulanSekarang } from "@/lib/format";
import type { Laporan } from "@/lib/tipe";

export const metadata: Metadata = { title: "Cetak laporan" };

type Props = { searchParams: Promise<{ bulan?: string | string[] }> };

async function Isi({ searchParams }: Props) {
  const diminta = (await searchParams).bulan;
  const bulan = typeof diminta === "string" && diminta ? diminta : bulanSekarang();
  const hasil = await ambilAtauPesan<{ data: Laporan }>(
    `/dashboard/laporan?bulan=${encodeURIComponent(bulan)}`,
  );
  const gagal = "message" in hasil;
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3 print:hidden">
        <Form action="/admin/laporan" className="flex flex-wrap items-end gap-2">
          <Isian label="Bulan">
            <Input name="bulan" type="month" placeholder="2026-12" defaultValue={bulan} required />
          </Isian>
          <TombolCari teks="Tampilkan" />
        </Form>
        {!gagal && <TombolCetak />}
      </div>
      {gagal ? <PesanGagal pesan={hasil.message} /> : <LembarLaporan laporan={hasil.data} />}
    </>
  );
}

/** Halaman cetak laporan satu bulan. Input: bulan berformat YYYY-MM di alamat halaman. */
export default function HalamanLaporan({ searchParams }: Props) {
  return (
    <>
      <div className="print:hidden">
        <TautanKembali href="/admin" teks="Dasbor" />
        <KepalaHalaman judul="Cetak laporan" />
      </div>
      <Suspense fallback={<Memuat />}>
        <Isi searchParams={searchParams} />
      </Suspense>
    </>
  );
}
