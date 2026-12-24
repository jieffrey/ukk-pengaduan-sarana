import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { Memuat } from "@/components/pesan";
import { SegmenTautan } from "@/components/segmen";
import { buttonVariants } from "@/components/ui/button";
import { KeteranganWarna } from "@/features/denah/keterangan-warna";
import { PanelRuangan } from "@/features/denah/panel-ruangan";
import { PetaDenah } from "@/features/denah/peta-denah";
import { alamatDenah, type ParamDenah, pilihDenah } from "@/features/denah/pilihan";
import { TulisAlamat } from "@/features/denah/tulis-alamat";
import { ambil } from "@/lib/api-server";
import type { Gedung, RuanganDenah } from "@/lib/tipe";

export const metadata: Metadata = { title: "Denah" };

const HALAMAN = "/admin/denah";
const UKURAN = { lebar: 660, tinggi: 430, angka: 19, teks: 14 };

type Props = { searchParams: Promise<ParamDenah> };

function BelumAdaRuangan() {
  return (
    <div className="space-y-4 rounded-xl border bg-permukaan p-5">
      <p>Belum ada ruangan di sini. Tambahkan dulu supaya siswa bisa memilihnya saat melapor.</p>
      <Link href="/admin/ruangan" className={buttonVariants()}>
        Kelola ruangan
      </Link>
    </div>
  );
}

async function Isi({ searchParams }: Props) {
  const { data: daftarGedung } = await ambil<{ data: Gedung<RuanganDenah>[] }>("/ruangan/denah");
  const params = await searchParams;
  const pilihan = pilihDenah(daftarGedung, params);
  if (!pilihan) {
    return (
      <>
        <KepalaHalaman judul="Denah" />
        <BelumAdaRuangan />
      </>
    );
  }

  const { gedung, daftarLantai, lantai, ruangan } = pilihan;
  const bermasalah = daftarGedung.flatMap((g) => g.ruangan).filter((r) => r.status).length;
  return (
    <>
      <KepalaHalaman
        judul={bermasalah > 0 ? `${bermasalah} ruangan bermasalah` : "Semua ruangan aman"}
      >
        <SegmenTautan
          label="Gedung"
          daftar={daftarGedung.map((g) => ({
            teks: g.nama,
            href: alamatDenah(HALAMAN, g.id_gedung),
            aktif: g === gedung,
          }))}
        />
      </KepalaHalaman>
      {ruangan && ruangan.id_ruangan !== Number(params.ruangan) && (
        <TulisAlamat alamat={alamatDenah(HALAMAN, gedung.id_gedung, lantai, ruangan.id_ruangan)} />
      )}
      {ruangan ? (
        // Di layar lebar tingginya pas satu layar dan panel kanan digulir sendiri, supaya denah selalu
        // terlihat walaupun laporannya banyak.
        <div className="grid grid-cols-1 gap-3.5 xl:h-[calc(100dvh-8.5rem)] xl:min-h-130 xl:grid-cols-[minmax(0,1fr)_300px]">
          <section
            aria-label="Denah"
            className="flex flex-col gap-3.5 rounded-xl border bg-permukaan px-5 py-4.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <SegmenTautan
                label="Lantai"
                daftar={daftarLantai.map((nomor) => ({
                  teks: `Lantai ${nomor}`,
                  href: alamatDenah(HALAMAN, gedung.id_gedung, nomor),
                  aktif: nomor === lantai,
                }))}
              />
              <KeteranganWarna />
            </div>
            {/* Di layar kecil denah bisa digeser ke samping, supaya tulisannya tetap terbaca. */}
            <div className="grid grow items-center overflow-x-auto">
              <div className="mx-auto w-full max-w-165 min-w-130">
                <PetaDenah
                  ruangan={gedung.ruangan}
                  lantai={lantai}
                  dipilih={ruangan.id_ruangan}
                  ukuran={UKURAN}
                  buatHref={(id) => alamatDenah(HALAMAN, gedung.id_gedung, lantai, id)}
                />
              </div>
            </div>
          </section>
          <section
            aria-label="Laporan di ruangan ini"
            className="flex flex-col gap-3.5 rounded-xl border bg-permukaan px-5.5 py-5 xl:overflow-y-auto"
          >
            <PanelRuangan ruangan={ruangan} />
          </section>
        </div>
      ) : (
        <BelumAdaRuangan />
      )}
    </>
  );
}

/** Denah sekolah untuk admin. Input: gedung, lantai, dan ruangan yang dipilih dari alamat. */
export default function HalamanDenah({ searchParams }: Props) {
  return (
    <Suspense fallback={<Memuat />}>
      <Isi searchParams={searchParams} />
    </Suspense>
  );
}
