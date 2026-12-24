import Image from "next/image";
import Link from "next/link";
import { LabelStatus } from "@/components/label-status";
import { ambil } from "@/lib/api-server";
import type { Aspirasi, DetailAspirasi } from "@/lib/tipe";
import { catatanTerakhir } from "./langkah";

const TAUTAN =
  "mt-auto inline-flex min-h-11 items-center rounded-full bg-aksi px-4.5 font-semibold hover:bg-aksi-tekan";

/** Kartu biru tua di beranda: laporan siswa yang paling baru diperbarui dan belum selesai. */
export async function KartuBerjalan({ aspirasi }: { aspirasi: Aspirasi }) {
  const { id_aspirasi: id, lokasi } = aspirasi;
  const { data } = await ambil<{ data: DetailAspirasi }>(`/aspirasi/${id}`);
  const catatan = catatanTerakhir(data.histori);
  return (
    <section
      aria-label="Laporanmu yang berjalan"
      className="flex gap-3.5 rounded-xl bg-tua p-4 text-permukaan md:gap-5 md:p-5"
    >
      {aspirasi.ada_foto && (
        <Image
          src={`/api/v1/aspirasi/${id}/foto`}
          alt={`Foto dari ${lokasi}`}
          width={92}
          height={132}
          unoptimized
          className="h-33 w-23 shrink-0 rounded-lg bg-tua-terang object-cover"
        />
      )}
      <div className="flex min-w-0 grow flex-col items-start gap-1">
        <LabelStatus status={aspirasi.status} />
        <h2 className="mt-1 text-lg leading-snug font-semibold wrap-anywhere">
          {aspirasi.ket_kategori}, {aspirasi.nama_ruangan ?? lokasi}
        </h2>
        {catatan && (
          <p className="mb-2 line-clamp-2 text-[13px] text-tua-redup wrap-anywhere">{catatan}</p>
        )}
        <Link href={`/siswa/aspirasi/${id}`} className={TAUTAN}>
          Lihat progres
        </Link>
      </div>
    </section>
  );
}

/** Pengganti kartu biru tua untuk siswa yang belum pernah melapor. */
export function AjakanLapor() {
  return (
    <section className="flex flex-col items-start gap-1 rounded-xl bg-tua p-4 text-permukaan md:p-5">
      <h2 className="text-lg leading-snug font-semibold">Kamu belum pernah melapor</h2>
      <p className="mb-3 text-[13px] text-tua-redup">
        Pilih ruangannya di denah, lalu ceritakan apa yang rusak.
      </p>
      <Link href="/siswa/denah" className={TAUTAN}>
        Buka denah
      </Link>
    </section>
  );
}
