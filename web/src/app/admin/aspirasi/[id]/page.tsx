import type { Metadata } from "next";
import { Suspense } from "react";
import { Kartu } from "@/components/kartu";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { LabelStatus } from "@/components/label-status";
import { Memuat } from "@/components/pesan";
import { TautanKembali } from "@/components/tautan-kembali";
import { FotoAspirasi } from "@/features/aspirasi/foto-aspirasi";
import { GarisWaktu } from "@/features/aspirasi/garis-waktu";
import { susunLangkah } from "@/features/aspirasi/langkah";
import { LaporanBerulang } from "@/features/aspirasi/laporan-berulang";
import { FormProgres } from "@/features/umpan-balik/form-progres";
import { FormTindakan } from "@/features/umpan-balik/form-tindakan";
import { ambil } from "@/lib/api-server";
import type { DetailAspirasi } from "@/lib/tipe";

export const metadata: Metadata = { title: "Detail aspirasi" };

type Props = { params: Promise<{ id: string }> };

async function Detail({ params }: Props) {
  const { id } = await params;
  const { data } = await ambil<{ data: DetailAspirasi }>(`/aspirasi/${encodeURIComponent(id)}`);
  const { status, jumlah_dukungan: dukungan } = data;
  return (
    <>
      <KepalaHalaman judul={`${data.ket_kategori}, ${data.nama_ruangan ?? data.lokasi}`}>
        <LabelStatus status={status} />
      </KepalaHalaman>
      <div className="grid grid-cols-1 items-start gap-3.5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-3.5">
          <Kartu>
            {data.ada_foto && (
              <FotoAspirasi id={data.id_aspirasi} lokasi={data.lokasi} className="rounded-lg" />
            )}
            <p className="text-base font-medium whitespace-pre-line wrap-anywhere">{data.ket}</p>
            <p className="text-redup wrap-anywhere">
              {data.nama_siswa}, {data.kelas}, NIS {data.nis}
              <br />
              {data.lokasi}
              {dukungan > 0 && (
                <>
                  <br />
                  <strong className="font-semibold text-teks">{dukungan} siswa lain</strong>{" "}
                  mengalami hal yang sama.
                </>
              )}
            </p>
            <LaporanBerulang aspirasi={data} />
            {data.feedback && (
              <div>
                <h2 className="mb-1 font-semibold">Umpan balik terakhir</h2>
                <p className="rounded-lg bg-lembut px-3.5 py-2.5 whitespace-pre-line wrap-anywhere">
                  {data.feedback}
                </p>
              </div>
            )}
          </Kartu>
          <Kartu judul="Perjalanan laporan">
            <GarisWaktu langkah={susunLangkah(data, "Siswa akan diminta menilai hasilnya")} />
          </Kartu>
        </div>
        {status === "Selesai" ? (
          <Kartu judul="Sudah selesai">
            <p className="text-redup">
              {data.dinilai_beres_pada
                ? "Siswa menilai sudah beres, jadi laporan ini tidak bisa diubah lagi."
                : "Menunggu penilaian siswa. Kalau masih rusak, laporan ini kembali ke Menunggu."}
            </p>
          </Kartu>
        ) : (
          <div className="space-y-3.5">
            <Kartu judul="Tindakan">
              <FormTindakan id={data.id_aspirasi} status={status} bisaLangsung />
            </Kartu>
            <Kartu>
              <FormProgres id={data.id_aspirasi} />
            </Kartu>
          </div>
        )}
      </div>
    </>
  );
}

/** Detail aspirasi untuk admin, dengan tindakan dan catatan. Input: id dari alamat. */
export default function HalamanDetailAdmin({ params }: Props) {
  return (
    <>
      <TautanKembali href="/admin/aspirasi" teks="Aspirasi" />
      <Suspense fallback={<Memuat />}>
        <Detail params={params} />
      </Suspense>
    </>
  );
}
