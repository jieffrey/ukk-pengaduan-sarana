import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { IsiAspirasi } from "@/features/aspirasi/isi-aspirasi";
import { ambil } from "@/lib/api-server";
import type { DetailAspirasi } from "@/lib/tipe";

export const metadata: Metadata = { title: "Detail aspirasi" };

type Props = { params: Promise<{ id: string }> };

async function Detail({ params }: Props) {
  const { id } = await params;
  const { data } = await ambil<{ data: DetailAspirasi }>(`/aspirasi/${encodeURIComponent(id)}`);
  return (
    <>
      <h1 className="mt-2 mb-1 text-2xl font-bold break-words">
        {data.ket_kategori}, {data.lokasi}
      </h1>
      <IsiAspirasi aspirasi={data} />
    </>
  );
}

export default function HalamanDetail({ params }: Props) {
  return (
    <>
      <Link href="/siswa" className="font-semibold text-utama underline underline-offset-4">
        Kembali ke aspirasi saya
      </Link>
      <Suspense fallback={<Memuat />}>
        <Detail params={params} />
      </Suspense>
    </>
  );
}
