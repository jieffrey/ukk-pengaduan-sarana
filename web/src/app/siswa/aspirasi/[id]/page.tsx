import type { Metadata } from "next";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { FotoAspirasi } from "@/features/aspirasi/foto-aspirasi";
import { ambil } from "@/lib/api-server";
import type { Aspirasi } from "@/lib/tipe";

export const metadata: Metadata = { title: "Detail aspirasi" };

type Props = { params: Promise<{ id: string }> };

async function Detail({ params }: Props) {
  const { id } = await params;
  const { data } = await ambil<{ data: Aspirasi }>(`/aspirasi/${encodeURIComponent(id)}`);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">
        {data.ket_kategori}, {data.lokasi}
      </h1>
      <p>Status: {data.status}</p>
      <p className="whitespace-pre-line break-words">{data.ket}</p>
      {data.ada_foto && <FotoAspirasi id={data.id_aspirasi} lokasi={data.lokasi} />}
    </div>
  );
}

export default function HalamanDetail({ params }: Props) {
  return (
    <Suspense fallback={<Memuat />}>
      <Detail params={params} />
    </Suspense>
  );
}
