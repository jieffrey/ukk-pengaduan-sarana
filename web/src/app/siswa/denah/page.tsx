import type { Metadata } from "next";
import { Suspense } from "react";
import { MuatUlangSaatKembali } from "@/components/muat-ulang-saat-kembali";
import { Memuat } from "@/components/pesan";
import { SegmenTautan } from "@/components/segmen";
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
  return <h1 className="text-2xl leading-tight font-semibold tracking-tight">Ruang mana?</h1>;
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
            teks: g.nama.replace("Gedung", "Gd."),
            href: alamatDenah(HALAMAN, g.id_gedung),
            aktif: g === gedung,
          }))}
        />
      </div>
      <SegmenTautan
        label="Lantai"
        daftar={daftarLantai.map((nomor) => ({
          teks: `Lt. ${nomor}`,
          href: alamatDenah(HALAMAN, gedung.id_gedung, nomor),
          aktif: nomor === lantai,
        }))}
      />
      <div className="-mx-3 grid grow items-center">
        <PetaDenah
          ruangan={gedung.ruangan}
          lantai={lantai}
          dipilih={ruangan.id_ruangan}
          ukuran={UKURAN}
          buatHref={(id) => alamatDenah(HALAMAN, gedung.id_gedung, lantai, id)}
          // Di layar laptop yang pendek denahnya mengecil, supaya tombol lapor tetap terlihat.
          className="max-h-[max(15rem,calc(100dvh-30rem))]"
        />
      </div>
      <LembarRuangan ruangan={ruangan} />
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
