import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Kartu } from "@/components/kartu";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { SegmenTautan } from "@/components/segmen";
import { buttonVariants } from "@/components/ui/button";
import { AngkaUtama, AngkaUtamaMemuat } from "@/features/dashboard/angka-utama";
import {
  IsiGrafikKategori,
  IsiGrafikLaporan,
  IsiTerbaru,
  IsiTersering,
} from "@/features/dashboard/isi-kartu";
import { KartuMemuat } from "@/features/dashboard/kartu";

export const metadata: Metadata = { title: "Dasbor" };

type Props = { searchParams: Promise<{ bulan_terakhir?: string | string[] }> };

async function Isi({ searchParams }: Props) {
  const rentang = (await searchParams).bulan_terakhir === "3" ? 3 : 6;
  return (
    <>
      <KepalaHalaman judul="Dasbor">
        <SegmenTautan
          label="Rentang grafik"
          daftar={[
            { teks: "6 bulan", href: "/admin", aktif: rentang === 6 },
            { teks: "3 bulan", href: "/admin?bulan_terakhir=3", aktif: rentang === 3 },
          ]}
        />
        <Link href="/admin/laporan" className={buttonVariants()}>
          Cetak laporan
        </Link>
      </KepalaHalaman>
      <Suspense fallback={<AngkaUtamaMemuat />}>
        <AngkaUtama rentang={rentang} />
      </Suspense>
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,1fr)_292px]">
        <Kartu judul="Laporan masuk dan selesai">
          <Suspense fallback={<KartuMemuat />}>
            <IsiGrafikLaporan rentang={rentang} />
          </Suspense>
        </Kartu>
        <Kartu judul="Per kategori">
          <Suspense fallback={<KartuMemuat />}>
            <IsiGrafikKategori rentang={rentang} />
          </Suspense>
        </Kartu>
        <Kartu judul="Laporan terbaru">
          <Suspense fallback={<KartuMemuat />}>
            <IsiTerbaru rentang={rentang} />
          </Suspense>
        </Kartu>
        <Kartu judul="Paling sering rusak">
          <Suspense fallback={<KartuMemuat />}>
            <IsiTersering rentang={rentang} />
          </Suspense>
        </Kartu>
      </div>
    </>
  );
}

/** Dasbor admin. Rentang grafik (6 atau 3 bulan) disimpan di alamat halaman. */
export default function HalamanDasbor({ searchParams }: Props) {
  return (
    <Suspense fallback={<KepalaHalaman judul="Dasbor" />}>
      <Isi searchParams={searchParams} />
    </Suspense>
  );
}
