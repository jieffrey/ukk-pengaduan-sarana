import type { Metadata } from "next";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { TombolKeluar } from "@/features/auth/tombol-keluar";
import { wajibRole } from "@/lib/api-server";
import { inisial } from "@/lib/format";

export const metadata: Metadata = { title: "Akun" };

async function DataSiswa() {
  const { nama, nis, kelas } = await wajibRole("siswa");
  return (
    <div className="flex items-center gap-3.5 rounded-xl border bg-permukaan p-4 md:max-w-xl md:p-5">
      <span
        aria-hidden="true"
        className="grid size-13 shrink-0 place-items-center rounded-full bg-tua text-lg font-semibold text-permukaan"
      >
        {inisial(nama)}
      </span>
      <div className="min-w-0">
        <p className="text-base font-semibold wrap-anywhere">{nama}</p>
        <p className="text-redup">
          {kelas}, NIS {nis}
        </p>
      </div>
    </div>
  );
}

/** Akun siswa: nama, kelas, NIS, dan tombol keluar. */
export default function HalamanAkun() {
  return (
    <>
      <h1 className="text-2xl leading-tight font-semibold tracking-tight md:text-[28px]">Akun</h1>
      <Suspense fallback={<Memuat />}>
        <DataSiswa />
      </Suspense>
      <div className="-ml-3">
        <TombolKeluar />
      </div>
    </>
  );
}
