import { Bell } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BINGKAI } from "@/components/kartu";
import { MuatUlangSaatKembali } from "@/components/muat-ulang-saat-kembali";
import { Memuat } from "@/components/pesan";
import { AjakanLapor, KartuBerjalan } from "@/features/aspirasi/kartu-berjalan";
import { BarisSekitar } from "@/features/dukungan/baris-dukungan";
import { Penilaian } from "@/features/umpan-balik/penilaian";
import { ambil, wajibRole } from "@/lib/api-server";
import type { AspirasiSekitar, DaftarAspirasi, DaftarKabar } from "@/lib/tipe";

export const metadata: Metadata = { title: "Beranda" };

function Lonceng({ belumDibaca }: { belumDibaca: number }) {
  return (
    <Link
      href="/siswa/kabar"
      aria-label={belumDibaca > 0 ? `Kabar, ${belumDibaca} baru` : "Kabar"}
      className="relative grid size-11.5 shrink-0 place-items-center rounded-full border hover:bg-latar"
    >
      <Bell aria-hidden="true" className="size-5.25" />
      {belumDibaca > 0 && (
        <span className="absolute top-2.5 right-2.75 size-2.25 rounded-full bg-menunggu" />
      )}
    </Link>
  );
}

async function Isi() {
  const [siswa, kabar, saya, sekitar] = await Promise.all([
    wajibRole("siswa"),
    ambil<DaftarKabar>("/kabar"),
    ambil<DaftarAspirasi>("/aspirasi/saya?per_halaman=100"),
    ambil<{ data: AspirasiSekitar[] }>("/aspirasi/sekitar?per_halaman=5"),
  ]);

  const terbaru = saya.data.toSorted((a, b) => b.diperbarui_pada.localeCompare(a.diperbarui_pada));
  const berjalan = terbaru.find((aspirasi) => aspirasi.status !== "Selesai");
  const belumDinilai = terbaru.find(
    (aspirasi) => aspirasi.status === "Selesai" && !aspirasi.dinilai_beres_pada,
  );
  return (
    <>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-redup wrap-anywhere">Halo, {siswa.nama.split(" ")[0]}</p>
          <h1 className="text-2xl leading-tight font-semibold tracking-tight md:text-[28px]">
            Ada yang rusak?
          </h1>
        </div>
        <Lonceng belumDibaca={kabar.meta.belum_dibaca} />
      </div>
      <div className="grid gap-4.5 md:gap-5 lg:grid-cols-2 lg:items-start">
        <div className="flex min-w-0 flex-col gap-4.5 md:gap-5">
          {saya.meta.total === 0 && <AjakanLapor />}
          {berjalan && <KartuBerjalan aspirasi={berjalan} />}
          <Penilaian aspirasi={belumDinilai ?? null} />
        </div>
        {sekitar.data.length > 0 && (
          <section className={BINGKAI}>
            <h2 className="mb-1 text-base font-semibold">Ngalamin ini juga?</h2>
            <ul>
              {sekitar.data.map((aspirasi) => (
                <BarisSekitar key={aspirasi.id_aspirasi} aspirasi={aspirasi} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}

/** Beranda siswa: laporan yang berjalan, penilaian, dan laporan siswa lain yang bisa didukung. */
export default function BerandaSiswa() {
  return (
    <>
      <MuatUlangSaatKembali />
      <Suspense fallback={<Memuat />}>
        <Isi />
      </Suspense>
    </>
  );
}
