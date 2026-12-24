import { cn } from "cn";
import type { Metadata } from "next";
import { Suspense } from "react";
import { BINGKAI } from "@/components/kartu";
import { MuatUlangSaatKembali } from "@/components/muat-ulang-saat-kembali";
import { Memuat } from "@/components/pesan";
import { SegmenTautan } from "@/components/segmen";
import { KeteranganWarna } from "@/features/denah/keterangan-warna";
import { LembarRuangan } from "@/features/denah/lembar-ruangan";
import { PetaDenah } from "@/features/denah/peta-denah";
import { alamatDenah, type ParamDenah, pilihDenah } from "@/features/denah/pilihan";
import { ambil } from "@/lib/api-server";
import type { Gedung, RuanganDenah } from "@/lib/tipe";

export const metadata: Metadata = { title: "Denah" };

const HALAMAN = "/siswa/denah";
const UKURAN = { lebar: 378, tinggi: 300, angka: 15, teks: 12 };

type Props = { searchParams: Promise<ParamDenah> };

function Judul() {
  return (
    <h1 className="text-2xl leading-tight font-semibold tracking-tight md:text-[28px]">
      Ruang mana?
    </h1>
  );
}

async function Isi({ searchParams }: Props) {
  const { data: daftarGedung } = await ambil<{ data: Gedung<RuanganDenah>[] }>("/ruangan/denah");
  const pilihan = pilihDenah(daftarGedung, await searchParams);
  if (!pilihan?.ruangan) {
    return (
      <>
        <Judul />
        <p>Denahnya belum diisi, jadi kamu belum bisa melapor. Beri tahu petugas sarana.</p>
      </>
    );
  }

  const { gedung, daftarLantai, lantai, ruangan } = pilihan;
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <Judul />
        <SegmenTautan
          label="Gedung"
          daftar={daftarGedung.map((g) => ({
            teks: g.nama,
            singkat: g.nama.replace("Gedung", "Gd."),
            href: alamatDenah(HALAMAN, g.id_gedung),
            aktif: g === gedung,
          }))}
        />
      </div>
      <div className="flex grow flex-col gap-4.5 md:gap-5 lg:grid lg:grow-0 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-label="Denah" className={cn(BINGKAI, "flex grow flex-col gap-4.5")}>
          <div className="flex flex-col gap-4.5 md:flex-row md:flex-wrap md:items-center md:justify-between md:gap-3">
            <SegmenTautan
              label="Lantai"
              daftar={daftarLantai.map((nomor) => ({
                teks: `Lantai ${nomor}`,
                singkat: `Lt. ${nomor}`,
                href: alamatDenah(HALAMAN, gedung.id_gedung, nomor),
                aktif: nomor === lantai,
              }))}
            />
            <div className="hidden md:block">
              <KeteranganWarna />
            </div>
          </div>
          <div className="-mx-3 grid grow items-center">
            <PetaDenah
              ruangan={gedung.ruangan}
              lantai={lantai}
              dipilih={ruangan.id_ruangan}
              ukuran={UKURAN}
              buatHref={(id) => alamatDenah(HALAMAN, gedung.id_gedung, lantai, id)}
              // Di layar laptop yang pendek denahnya mengecil, supaya tombol lapor tetap terlihat.
              className="max-h-[max(15rem,calc(100dvh-30rem))] md:max-h-[max(22rem,calc(100dvh-20rem))]"
            />
          </div>
        </section>
        <LembarRuangan ruangan={ruangan} />
      </div>
    </>
  );
}

/** Denah untuk siswa: memilih ruangan, mendukung laporan yang sudah ada, atau melapor. */
export default function DenahSiswa({ searchParams }: Props) {
  return (
    <>
      <MuatUlangSaatKembali />
      <Suspense
        fallback={
          <>
            <Judul />
            <Memuat />
          </>
        }
      >
        <Isi searchParams={searchParams} />
      </Suspense>
    </>
  );
}
