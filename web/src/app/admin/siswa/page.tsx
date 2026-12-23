import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { IsianTeks } from "@/components/isian";
import { Memuat, PesanGagal } from "@/components/pesan";
import { TeksTautan, TombolCari } from "@/components/tanda-memuat";
import { kelasTombol } from "@/components/tombol";
import { KelolaSiswa } from "@/features/siswa/kelola-siswa";
import { ambilAtauPesan } from "@/lib/api-server";
import type { Siswa } from "@/lib/tipe";

export const metadata: Metadata = { title: "Siswa" };

type Props = { searchParams: Promise<{ cari?: string | string[] }> };

async function Isi({ searchParams }: Props) {
  const nilai = (await searchParams).cari;
  const cari = (Array.isArray(nilai) ? nilai[0] : nilai)?.trim() ?? "";
  const hasil = await ambilAtauPesan<{ data: Siswa[] }>(`/siswa?cari=${encodeURIComponent(cari)}`);

  return (
    <>
      <Form key={cari} action="/admin/siswa" className="mb-6 flex flex-wrap items-end gap-3">
        <div className="w-full sm:w-72">
          <IsianTeks
            label="Cari NIS, nama, atau kelas"
            name="cari"
            type="search"
            defaultValue={cari}
            maxLength={100}
          />
        </div>
        <TombolCari teks="Cari" />
        {cari && (
          <Link href="/admin/siswa" className={kelasTombol("biasa")}>
            <TeksTautan teks="Tampilkan semua" />
          </Link>
        )}
      </Form>
      {"message" in hasil ? (
        <PesanGagal pesan={hasil.message} />
      ) : (
        <KelolaSiswa daftar={hasil.data} cari={cari} />
      )}
    </>
  );
}

/** Halaman kelola siswa. Input: kata pencarian dari alamat. */
export default function HalamanSiswaAdmin({ searchParams }: Props) {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">Siswa</h1>
      <Suspense fallback={<Memuat />}>
        <Isi searchParams={searchParams} />
      </Suspense>
    </>
  );
}
