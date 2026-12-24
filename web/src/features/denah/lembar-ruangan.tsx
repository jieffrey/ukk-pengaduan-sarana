import Link from "next/link";
import { LabelStatus } from "@/components/label-status";
import { buttonVariants } from "@/components/ui/button";
import { BarisRuangan } from "@/features/dukungan/baris-dukungan";
import { ambil } from "@/lib/api-server";
import type { AspirasiSekitar, DaftarAspirasi, RuanganDenah } from "@/lib/tipe";

async function ambilLaporanAktif(idRuangan: number) {
  const [saya, sekitar] = await Promise.all([
    ambil<DaftarAspirasi>("/aspirasi/saya?per_halaman=100"),
    ambil<{ data: AspirasiSekitar[] }>(`/aspirasi/sekitar?id_ruangan=${idRuangan}&per_halaman=100`),
  ]);
  return {
    milikSaya: saya.data.filter((a) => a.id_ruangan === idRuangan && a.status !== "Selesai"),
    milikSiswaLain: sekitar.data,
  };
}

/** Lembar bawah di denah siswa, atau panel di sampingnya di layar lebar: laporan aktif di ruangan yang dipilih, dan tombol lapor. */
export async function LembarRuangan({ ruangan }: { ruangan: RuanganDenah }) {
  const laporan = ruangan.status ? await ambilLaporanAktif(ruangan.id_ruangan) : null;
  return (
    <section
      key={ruangan.id_ruangan}
      aria-label="Ruangan yang dipilih"
      className="-mx-4.5 -mb-28 flex animate-in flex-col gap-3.5 rounded-t-xl border-t bg-permukaan px-4.5 pt-2.5 pb-28 shadow-lembar duration-200 slide-in-from-bottom-4 md:m-0 md:rounded-xl md:border md:p-5.5 md:shadow-none"
    >
      <span
        aria-hidden="true"
        className="h-1 w-9 self-center rounded-full bg-garis-tombol md:hidden"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="max-w-full text-lg leading-snug font-semibold wrap-anywhere">
          {ruangan.nama}
        </h2>
        {ruangan.status && <LabelStatus status={ruangan.status} />}
      </div>
      {laporan ? (
        <ul className="space-y-3.5">
          {laporan.milikSaya.map((aspirasi) => (
            <li key={aspirasi.id_aspirasi} className="flex items-center gap-3">
              <div className="min-w-0 grow">
                <p>
                  <strong className="font-semibold">{aspirasi.ket_kategori}</strong>, laporanmu
                </p>
                <p className="line-clamp-2 text-[13px] text-redup wrap-anywhere">{aspirasi.ket}</p>
              </div>
              <Link
                href={`/siswa/aspirasi/${aspirasi.id_aspirasi}`}
                className="inline-flex min-h-11 items-center rounded-full border border-garis-isian px-3.5 text-[13px] font-semibold whitespace-nowrap hover:bg-latar"
              >
                Lihat progres
              </Link>
            </li>
          ))}
          {laporan.milikSiswaLain.map((aspirasi) => (
            <BarisRuangan key={aspirasi.id_aspirasi} aspirasi={aspirasi} />
          ))}
        </ul>
      ) : (
        <p className="-mt-3 text-redup">Belum ada laporan</p>
      )}
      <Link
        href={`/siswa/lapor?ruangan=${ruangan.id_ruangan}`}
        className={buttonVariants({ className: "min-h-13 text-[15px] lg:mt-auto" })}
      >
        {laporan ? "Lapor kerusakan lain" : "Lapor kerusakan"}
      </Link>
    </section>
  );
}
