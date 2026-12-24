import type { Metadata } from "next";
import { Suspense } from "react";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { Memuat } from "@/components/pesan";
import { SegmenTautan } from "@/components/segmen";
import { FormGedung } from "@/features/ruangan/form-gedung";
import { FormIsiSisi } from "@/features/ruangan/form-isi-sisi";
import { FormRuangan } from "@/features/ruangan/form-ruangan";
import { alamatRuangan, type ParamRuangan, pilihLetak } from "@/features/ruangan/letak";
import { SusunanRuangan } from "@/features/ruangan/susunan-ruangan";
import { ambil } from "@/lib/api-server";
import type { Gedung } from "@/lib/tipe";

export const metadata: Metadata = { title: "Ruangan" };

type Props = { searchParams: Promise<ParamRuangan> };

/** Nomor setelah kelas bernomor tertinggi, contoh 28 kalau kelas terakhir Ruang 27. */
function nomorBerikutnya(daftarGedung: Gedung[]): number {
  const nomor = daftarGedung
    .flatMap((gedung) => gedung.ruangan)
    .map(({ label }) => (/^\d+$/.test(label ?? "") ? Number(label) : 0));
  return Math.max(0, ...nomor) + 1;
}

async function Isi({ searchParams }: Props) {
  const { data: daftarGedung } = await ambil<{ data: Gedung[] }>("/ruangan");
  const pilihan = pilihLetak(daftarGedung, await searchParams);
  if (!pilihan) {
    return (
      <>
        <KepalaHalaman judul="Ruangan">
          <FormGedung />
        </KepalaHalaman>
        <p className="rounded-xl border bg-permukaan p-5">
          Belum ada gedung. Tambahkan gedung dulu, lalu isi ruangannya.
        </p>
      </>
    );
  }

  const { gedung, lantai, daftarLantai, lantaiBaru, sisi, isi, ruangan } = pilihan;
  const letak = { id_gedung: gedung.id_gedung, lantai, sisi };
  return (
    <>
      <KepalaHalaman judul="Ruangan">
        <SegmenTautan
          label="Gedung"
          daftar={daftarGedung.map((g) => ({
            teks: g.nama,
            href: alamatRuangan({ id_gedung: g.id_gedung, lantai: 1, sisi: "bawah" }),
            aktif: g === gedung,
          }))}
        />
        <FormGedung key="tambah" />
      </KepalaHalaman>
      <div className="grid grid-cols-1 gap-3.5 xl:min-h-[calc(100dvh-8.5rem)] xl:grid-cols-[minmax(0,1fr)_300px]">
        <section
          aria-label="Susunan ruangan"
          className="flex flex-col gap-4.5 rounded-xl border bg-permukaan px-5.5 py-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SegmenTautan
              label="Lantai"
              daftar={[
                ...daftarLantai.map((nomor) => ({
                  teks: `Lantai ${nomor}`,
                  href: alamatRuangan({ ...letak, lantai: nomor }),
                  aktif: nomor === lantai,
                })),
                ...(lantaiBaru
                  ? [
                      {
                        teks: "Tambah lantai",
                        href: alamatRuangan({ ...letak, lantai: lantaiBaru }),
                        aktif: false,
                      },
                    ]
                  : []),
              ]}
            />
            <FormGedung key={gedung.id_gedung} gedung={gedung} />
          </div>
          <SusunanRuangan gedung={gedung} lantai={lantai} dipilih={{ sisi, ruangan }} />
        </section>
        <section
          aria-label="Atur ruangan"
          className="flex flex-col gap-4 rounded-xl border bg-permukaan px-5.5 py-5"
        >
          {ruangan ? (
            <FormRuangan
              key={ruangan.id_ruangan}
              ruangan={ruangan}
              letak={letak}
              jumlah={isi.length}
            />
          ) : (
            <FormIsiSisi
              key={alamatRuangan(letak)}
              letak={letak}
              nomorBaru={nomorBerikutnya(daftarGedung)}
              kosong={isi.length === 0}
            />
          )}
        </section>
      </div>
    </>
  );
}

/** Halaman untuk mengatur gedung dan ruangan. Letak yang dipilih disimpan di alamat. */
export default function HalamanRuangan({ searchParams }: Props) {
  return (
    <Suspense fallback={<Memuat />}>
      <Isi searchParams={searchParams} />
    </Suspense>
  );
}
