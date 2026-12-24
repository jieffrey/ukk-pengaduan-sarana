import { cn } from "cn";
import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { LabelStatus } from "@/components/label-status";
import { MuatUlangSaatKembali } from "@/components/muat-ulang-saat-kembali";
import { Memuat } from "@/components/pesan";
import { TautanKembali } from "@/components/tautan-kembali";
import { GarisWaktu } from "@/features/aspirasi/garis-waktu";
import { catatanTerakhir, susunLangkah } from "@/features/aspirasi/langkah";
import { Penilaian } from "@/features/umpan-balik/penilaian";
import { ambil } from "@/lib/api-server";
import type { DetailAspirasi } from "@/lib/tipe";

export const metadata: Metadata = { title: "Progres" };

type Props = { params: Promise<{ id: string }> };

async function Progres({ params }: Props) {
  const { id } = await params;
  const { data } = await ambil<{ data: DetailAspirasi }>(`/aspirasi/${encodeURIComponent(id)}`);
  const catatan = catatanTerakhir(data.histori);
  const belumDinilai = data.status === "Selesai" && !data.dinilai_beres_pada;
  return (
    // Di HP tiap bagian menumpuk sedikit di atas bagian sebelumnya, jadi sudut bulatnya terlihat.
    // Di layar lebar bagiannya jadi kartu, dan garis waktunya pindah ke samping.
    <div className="-mx-4.5 -mt-6 md:m-0 md:grid md:gap-x-5 md:gap-y-4 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
      <div className="hidden md:block lg:col-span-full">
        <TautanKembali href="/siswa/riwayat" teks="Riwayat" />
      </div>
      <div className="md:flex md:min-w-0 md:flex-col md:gap-5">
        <div
          className={cn(
            "relative overflow-hidden bg-tua-terang md:rounded-xl",
            data.ada_foto ? "h-62.5 md:h-90" : "h-24 md:hidden",
          )}
        >
          {data.ada_foto && (
            <Image
              src={`/api/v1/aspirasi/${data.id_aspirasi}/foto`}
              alt={`Foto dari ${data.lokasi}`}
              fill
              unoptimized
              className="object-cover"
            />
          )}
          <Link
            href="/siswa/riwayat"
            aria-label="Kembali ke riwayat"
            className="absolute top-4.5 left-3.5 grid size-11.5 place-items-center rounded-full border bg-permukaan hover:bg-lembut md:hidden"
          >
            <ChevronLeft aria-hidden="true" className="size-5.5" />
          </Link>
        </div>
        {catatan && (
          <p className="relative -mt-4.5 rounded-t-xl bg-tua px-4.5 pt-3 pb-7 text-center text-[13px] text-permukaan md:hidden">
            <span className="line-clamp-2 wrap-anywhere">{catatan}</span>
          </p>
        )}
        <div className="relative -mt-4 flex flex-col gap-3.5 rounded-t-xl bg-permukaan px-4.5 pt-3 md:m-0 md:rounded-xl md:border md:p-5.5">
          <span
            aria-hidden="true"
            className="h-1 w-9 self-center rounded-full bg-garis-tombol md:hidden"
          />
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <h1 className="max-w-full text-[22px] leading-tight font-semibold tracking-tight wrap-anywhere">
              {data.ket_kategori}, {data.nama_ruangan ?? data.lokasi}
            </h1>
            <LabelStatus status={data.status} />
          </div>
          <p className="whitespace-pre-line text-redup wrap-anywhere">
            {data.ket}
            {data.jumlah_dukungan > 0 && (
              <>
                {"\n"}
                <strong className="font-semibold text-teks">
                  {data.jumlah_dukungan} siswa lain
                </strong>{" "}
                mengalami hal yang sama.
              </>
            )}
          </p>
          <Penilaian aspirasi={belumDinilai ? data : null} />
        </div>
      </div>
      <section
        aria-label="Progres"
        className="bg-permukaan px-4.5 pt-3.5 md:rounded-xl md:border md:p-5.5"
      >
        <GarisWaktu langkah={susunLangkah(data, "Kamu akan diminta menilai hasilnya")} />
      </section>
    </div>
  );
}

/** Progres satu laporan untuk siswa pemiliknya. Input: id dari alamat. */
export default function HalamanProgres({ params }: Props) {
  return (
    <>
      <MuatUlangSaatKembali />
      <Suspense fallback={<Memuat />}>
        <Progres params={params} />
      </Suspense>
    </>
  );
}
