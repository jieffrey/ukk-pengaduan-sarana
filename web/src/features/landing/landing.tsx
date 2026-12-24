import { cn } from "cn";
import Link from "next/link";
import { DenahCoba } from "./denah-coba";
import { DuaSisi } from "./dua-sisi";
import gaya from "./layar.module.css";
import { Perjalanan } from "./perjalanan";
import { SayaJuga } from "./saya-juga";
import { TanyaJawab } from "./tanya-jawab";

const TOMBOL_UTAMA =
  "inline-flex min-h-13 items-center justify-center rounded-md bg-permukaan px-5 text-[15px] font-semibold text-aksi transition-colors duration-150 hover:bg-aksi-muda active:bg-tua-redup";

// Garis fokus bawaan berwarna biru, jadi di atas bidang biru diganti putih.
const BIDANG_GELAP = "text-permukaan [&_a:focus-visible]:outline-permukaan";

// Bagian kosong menu tidak menerima tekanan, supaya ruangan di belakangnya tetap bisa ditekan.
function Navigasi() {
  return (
    <header
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 z-10 flex h-14 items-center justify-between gap-4 px-[5vw] lg:h-18 [&_a]:pointer-events-auto",
        BIDANG_GELAP,
      )}
    >
      <Link href="/" className="inline-flex min-h-11 items-center font-bold lg:text-lg">
        Pengaduan Sarana
      </Link>
      <nav aria-label="Navigasi utama" className="flex items-center gap-7 font-medium">
        <a href="#cara-kerja" className="hidden min-h-11 items-center hover:underline lg:flex">
          Cara kerja
        </a>
        <a href="#tanya-jawab" className="hidden min-h-11 items-center hover:underline lg:flex">
          Tanya jawab
        </a>
        <Link
          href="/login"
          className="inline-flex min-h-11 items-center rounded-md border border-tua-redup px-4 font-semibold transition-colors duration-150 hover:bg-tua-terang"
        >
          Masuk
        </Link>
      </nav>
    </header>
  );
}

function LayarPertama() {
  return (
    <section className={cn(gaya.layar, "bg-tua", BIDANG_GELAP)}>
      <div className={gaya.isi}>
        <h1 className="text-(length:--judul) leading-[1.05] font-bold tracking-[-0.03em] lg:max-w-[6.6em]">
          <span className="block">Ada yang rusak?</span>{" "}
          <span className="block">Tunjuk ruangannya.</span>
        </h1>
        <p className="mt-3 max-w-[26rem] text-base text-pretty leading-[1.55] text-tua-redup lg:mt-6 lg:text-lg">
          Pilih ruangan di denah, kirim laporannya, lalu pantau sampai beres.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 lg:mt-8">
          <Link href="/login" className={TOMBOL_UTAMA}>
            Lapor sekarang
          </Link>
          <a
            href="#cara-kerja"
            className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline"
          >
            Lihat cara kerjanya
          </a>
        </div>
      </div>
      <DenahCoba />
    </section>
  );
}

function Penutup() {
  return (
    <section
      className={cn(
        "flex flex-col items-start gap-8 bg-aksi px-[5vw] py-24 lg:py-36",
        BIDANG_GELAP,
      )}
    >
      <h2 className="max-w-[12em] text-[clamp(2.25rem,6vw,5rem)] text-balance leading-[1.05] font-bold tracking-[-0.03em]">
        Ruangan mana yang rusak hari ini?
      </h2>
      <Link href="/login" className={TOMBOL_UTAMA}>
        Lapor sekarang
      </Link>
    </section>
  );
}

function KakiHalaman() {
  return (
    <footer
      className={cn(
        "flex flex-wrap items-center gap-x-8 gap-y-1 border-t border-aksi-tekan bg-aksi px-[5vw] py-6",
        BIDANG_GELAP,
      )}
    >
      <p className="font-bold">Pengaduan Sarana</p>
      <Link
        href="/login"
        className="inline-flex min-h-11 min-w-11 items-center underline underline-offset-4"
      >
        Masuk
      </Link>
      <p className="lg:ml-auto">Proyek UKK siswa SMK Taruna Bhakti</p>
    </footer>
  );
}

/** Halaman depan untuk pengunjung yang belum masuk. Isinya tetap, tidak mengambil data dari backend. */
export function Landing() {
  return (
    <div className="relative">
      <Navigasi />
      <main>
        <LayarPertama />
        <Perjalanan />
        <SayaJuga />
        <DuaSisi />
        <TanyaJawab />
        <Penutup />
      </main>
      <KakiHalaman />
    </div>
  );
}
