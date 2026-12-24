import { Download } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { Memuat, PesanGagal } from "@/components/pesan";
import { bacaHalaman, PindahHalaman } from "@/components/pindah-halaman";
import { buttonVariants } from "@/components/ui/button";
import { bacaFilter, type NilaiFilter, susunQuery } from "@/features/aspirasi/filter";
import { FormFilter } from "@/features/aspirasi/form-filter";
import { TabelAspirasi } from "@/features/aspirasi/tabel-aspirasi";
import { ambil, ambilAtauPesan } from "@/lib/api-server";
import { bulanKeBelakang } from "@/lib/format";
import type { DaftarAspirasi, Kategori, Siswa } from "@/lib/tipe";

export const metadata: Metadata = { title: "Aspirasi" };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const BULAN_SAH = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Dua belas bulan terakhir, ditambah bulan yang sedang dipilih kalau lebih lama dari itu. */
function pilihanBulan({ bulan }: NilaiFilter): string[] {
  const daftar = bulanKeBelakang(12);
  if (bulan && BULAN_SAH.test(bulan) && !daftar.includes(bulan)) daftar.push(bulan);
  return daftar;
}

function Hasil({ hasil, filter }: { hasil: DaftarAspirasi; filter: NilaiFilter }) {
  if (hasil.data.length === 0) {
    return (
      <p className="rounded-xl border bg-permukaan px-5 py-6">
        {susunQuery(filter)
          ? "Tidak ada aspirasi yang cocok dengan filter."
          : "Belum ada aspirasi."}
      </p>
    );
  }
  return (
    <>
      {filter.id_ruangan && (
        <p>
          Hanya laporan di <strong>{hasil.data[0]?.nama_ruangan}</strong>.
        </p>
      )}
      <TabelAspirasi daftar={hasil.data} />
      <PindahHalaman
        meta={hasil.meta}
        buatHref={(nomor) => `/admin/aspirasi?${susunQuery(filter, nomor)}`}
      />
    </>
  );
}

async function Isi({ searchParams }: Props) {
  const params = await searchParams;
  const filter = bacaFilter(params);
  const query = susunQuery(filter);

  const [hasil, siswa, kategori] = await Promise.all([
    ambilAtauPesan<DaftarAspirasi>(`/aspirasi?${susunQuery(filter, bacaHalaman(params.halaman))}`),
    ambil<{ data: Siswa[] }>("/siswa"),
    ambil<{ data: Kategori[] }>("/kategori"),
  ]);
  return (
    <>
      <KepalaHalaman judul="Aspirasi">
        {query && (
          <Link href="/admin/aspirasi" className={buttonVariants({ variant: "ghost" })}>
            Hapus filter
          </Link>
        )}
        {/* Isi filenya mengikuti filter yang sedang dipakai. */}
        <a
          href={`/api/v1/aspirasi/unduh?${query}`}
          download
          className={buttonVariants({ variant: "outline" })}
        >
          <Download aria-hidden="true" />
          Unduh
        </a>
      </KepalaHalaman>
      <FormFilter
        filter={filter}
        daftarSiswa={siswa.data}
        daftarKategori={kategori.data}
        daftarBulan={pilihanBulan(filter)}
      />
      {"message" in hasil ? (
        <PesanGagal pesan={hasil.message} />
      ) : (
        <Hasil hasil={hasil} filter={filter} />
      )}
    </>
  );
}

/** Daftar aspirasi untuk admin. Input: filter dan nomor halaman dari alamat. */
export default function HalamanAspirasi({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <>
          <KepalaHalaman judul="Aspirasi" />
          <Memuat />
        </>
      }
    >
      <Isi searchParams={searchParams} />
    </Suspense>
  );
}
