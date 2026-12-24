import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { Isian } from "@/components/isian";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { Memuat, PesanGagal } from "@/components/pesan";
import { TeksTautan, TombolCari } from "@/components/tanda-memuat";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { KelolaSiswa } from "@/features/siswa/kelola-siswa";
import { ambilAtauPesan } from "@/lib/api-server";
import type { Siswa } from "@/lib/tipe";

export const metadata: Metadata = { title: "Siswa" };

type Props = { searchParams: Promise<{ cari?: string | string[] }> };

async function Isi({ searchParams }: Props) {
  const nilai = (await searchParams).cari;
  const cari = (Array.isArray(nilai) ? nilai[0] : nilai)?.trim() ?? "";
  const hasil = await ambilAtauPesan<{ data: Siswa[] }>(`/siswa?cari=${encodeURIComponent(cari)}`);
  const gagal = "message" in hasil ? hasil.message : null;

  return (
    <KelolaSiswa daftar={"data" in hasil ? hasil.data : []} cari={cari}>
      <Form key={cari} action="/admin/siswa" className="flex flex-wrap items-end gap-2">
        <div className="grow sm:max-w-72">
          <Isian label="Cari NIS, nama, atau kelas">
            <Input name="cari" type="search" defaultValue={cari} maxLength={100} />
          </Isian>
        </div>
        <TombolCari teks="Cari" />
        {cari && (
          <Link href="/admin/siswa" className={buttonVariants({ variant: "outline" })}>
            <TeksTautan teks="Tampilkan semua" />
          </Link>
        )}
      </Form>
      <PesanGagal pesan={gagal} />
    </KelolaSiswa>
  );
}

/** Halaman kelola siswa. Input: kata pencarian dari alamat. */
export default function HalamanSiswaAdmin({ searchParams }: Props) {
  return (
    <Suspense
      fallback={
        <>
          <KepalaHalaman judul="Siswa" />
          <Memuat />
        </>
      }
    >
      <Isi searchParams={searchParams} />
    </Suspense>
  );
}
