import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { IsiAspirasi } from "@/features/aspirasi/isi-aspirasi";
import { FormProgres } from "@/features/umpan-balik/form-progres";
import { FormStatus } from "@/features/umpan-balik/form-status";
import { ambil } from "@/lib/api-server";
import type { DetailAspirasi } from "@/lib/tipe";

export const metadata: Metadata = { title: "Detail aspirasi" };

type Props = { params: Promise<{ id: string }> };

async function Detail({ params }: Props) {
  const { id } = await params;
  const { data } = await ambil<{ data: DetailAspirasi }>(`/aspirasi/${encodeURIComponent(id)}`);
  return (
    <>
      <h1 className="mt-2 text-2xl font-bold break-words">
        {data.ket_kategori}, {data.lokasi}
      </h1>
      <p className="mb-1">
        {data.nama_siswa}, {data.kelas} (NIS {data.nis})
      </p>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <IsiAspirasi aspirasi={data} />
        {data.status === "Selesai" ? (
          <p className="text-redup">Aspirasi sudah Selesai, jadi tidak bisa diubah lagi.</p>
        ) : (
          <div className="space-y-10">
            <FormStatus id={data.id_aspirasi} statusSekarang={data.status} />
            <FormProgres id={data.id_aspirasi} />
          </div>
        )}
      </div>
    </>
  );
}

export default function HalamanDetailAdmin({ params }: Props) {
  return (
    <>
      <Link
        href="/admin/aspirasi"
        className="font-semibold text-utama underline underline-offset-4"
      >
        Kembali ke daftar aspirasi
      </Link>
      <Suspense fallback={<Memuat />}>
        <Detail params={params} />
      </Suspense>
    </>
  );
}
