import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LabelStatus } from "@/components/label-status";
import { MuatUlangSaatKembali } from "@/components/muat-ulang-saat-kembali";
import { Memuat } from "@/components/pesan";
import { PetakRuangan } from "@/components/petak-ruangan";
import { bacaHalaman, PindahHalaman } from "@/components/pindah-halaman";
import { AjakanLapor } from "@/features/aspirasi/kartu-berjalan";
import { ambil } from "@/lib/api-server";
import { formatTanggal } from "@/lib/format";
import type { DaftarAspirasi } from "@/lib/tipe";

export const metadata: Metadata = { title: "Riwayat" };

type Props = { searchParams: Promise<{ halaman?: string | string[] }> };

async function Daftar({ searchParams }: Props) {
  const halaman = bacaHalaman((await searchParams).halaman);
  const { data, meta } = await ambil<DaftarAspirasi>(`/aspirasi/saya?halaman=${halaman}`);
  if (meta.total === 0) return <AjakanLapor />;

  return (
    <>
      <ul className="md:rounded-xl md:border md:bg-permukaan md:px-5.5 md:py-2 md:empty:hidden">
        {data.map((aspirasi) => (
          <li key={aspirasi.id_aspirasi} className="border-b md:last:border-0">
            <Link
              href={`/siswa/aspirasi/${aspirasi.id_aspirasi}`}
              className="-mx-2 flex items-center gap-3 rounded-lg px-2 py-2.5 hover:bg-latar md:gap-4 md:py-3"
            >
              <PetakRuangan label={aspirasi.label_ruangan} className="bg-lembut" />
              <span className="min-w-0 grow lg:w-64 lg:shrink-0 lg:grow-0">
                <strong className="block font-semibold wrap-break-word">
                  {aspirasi.ket_kategori}, {aspirasi.nama_ruangan ?? aspirasi.lokasi}
                </strong>
                <span className="block text-[13px] text-redup">
                  {formatTanggal(aspirasi.dibuat_pada)}
                </span>
              </span>
              <span className="hidden min-w-0 grow text-redup lg:line-clamp-1">{aspirasi.ket}</span>
              <LabelStatus status={aspirasi.status} />
            </Link>
          </li>
        ))}
      </ul>
      {data.length > 0 ? (
        <PindahHalaman meta={meta} buatHref={(nomor) => `/siswa/riwayat?halaman=${nomor}`} />
      ) : (
        <p>
          Tidak ada laporan di halaman ini.{" "}
          <Link href="/siswa/riwayat" className="text-aksi underline underline-offset-4">
            Buka halaman pertama
          </Link>
        </p>
      )}
    </>
  );
}

/** Semua laporan milik siswa. Input: nomor halaman dari alamat. */
export default function HalamanRiwayat({ searchParams }: Props) {
  return (
    <>
      <MuatUlangSaatKembali />
      <h1 className="text-2xl leading-tight font-semibold tracking-tight md:text-[28px]">
        Riwayat
      </h1>
      <Suspense fallback={<Memuat />}>
        <Daftar searchParams={searchParams} />
      </Suspense>
    </>
  );
}
