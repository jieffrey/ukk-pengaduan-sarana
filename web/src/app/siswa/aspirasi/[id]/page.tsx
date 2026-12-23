import type { Metadata } from "next";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { TautanKembali } from "@/components/tautan-kembali";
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
      <h1 className="mb-1 text-2xl font-bold">
        {data.ket_kategori}, {data.lokasi}
      </h1>
      <IsiAspirasi aspirasi={data} />
    </>
  );
}

/** Detail aspirasi untuk siswa pemiliknya. Input: id dari alamat. */
export default function HalamanDetail({ params }: Props) {
  return (
    <>
      <TautanKembali href="/siswa" teks="Kembali ke aspirasi saya" />
      <Suspense fallback={<Memuat />}>
        <Detail params={params} />
      </Suspense>
    </>
  );
}
