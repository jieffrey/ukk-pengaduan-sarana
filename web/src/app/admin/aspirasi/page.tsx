import type { Metadata } from "next";
import { Suspense } from "react";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { Memuat, PesanGagal } from "@/components/pesan";
import { bacaHalaman, PindahHalaman } from "@/components/pindah-halaman";
import { bacaFilter, susunQuery } from "@/features/aspirasi/filter";
import { FormFilter } from "@/features/aspirasi/form-filter";
import { TabelAspirasi } from "@/features/aspirasi/tabel-aspirasi";
import { ambil, ambilAtauPesan } from "@/lib/api-server";
import type { DaftarAspirasi, Kategori, Siswa } from "@/lib/tipe";

export const metadata: Metadata = { title: "Aspirasi" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function Hasil({
  hasil,
  buatHref,
}: {
  hasil: DaftarAspirasi;
  buatHref: (nomor: number) => string;
}) {
  if (hasil.data.length === 0) {
    return (
      <p className="border-y border-garis py-6">Tidak ada aspirasi yang cocok dengan filter.</p>
    );
  }
  return (
    <>
      <p className="mb-2 text-redup">{hasil.meta.total} aspirasi</p>
      <TabelAspirasi daftar={hasil.data} />
      <PindahHalaman meta={hasil.meta} buatHref={buatHref} />
    </>
  );
}

async function Isi({ searchParams }: Props) {
  const params = await searchParams;
  const filter = bacaFilter(params);
  const query = susunQuery(filter, bacaHalaman(params.halaman));

  const [hasil, siswa, kategori] = await Promise.all([
    ambilAtauPesan<DaftarAspirasi>(`/aspirasi?${query}`),
    ambil<{ data: Siswa[] }>("/siswa"),
    ambil<{ data: Kategori[] }>("/kategori"),
  ]);
  return (
    <>
      {/* key membuat isian form mengikuti alamat, misalnya setelah "Hapus filter" ditekan. */}
      <FormFilter
        key={susunQuery(filter, 1)}
        filter={filter}
        daftarSiswa={siswa.data}
        daftarKategori={kategori.data}
      />
      {"message" in hasil ? (
        <PesanGagal pesan={hasil.message} />
      ) : (
        <Hasil hasil={hasil} buatHref={(nomor) => `/admin/aspirasi?${susunQuery(filter, nomor)}`} />
      )}
    </>
  );
}

/** Daftar aspirasi untuk admin. Input: filter dan nomor halaman dari alamat. */
export default function HalamanAspirasi({ searchParams }: Props) {
  return (
    <>
      <KepalaHalaman judul="Aspirasi" />
      <Suspense fallback={<Memuat />}>
        <Isi searchParams={searchParams} />
      </Suspense>
    </>
  );
}
