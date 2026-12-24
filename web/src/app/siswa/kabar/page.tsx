import type { Metadata } from "next";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { TautanKembali } from "@/components/tautan-kembali";
import { BarisKabar } from "@/features/kabar/baris-kabar";
import { TandaiDibaca } from "@/features/kabar/tandai-dibaca";
import { ambil } from "@/lib/api-server";
import type { DaftarKabar } from "@/lib/tipe";

export const metadata: Metadata = { title: "Kabar" };

async function Daftar() {
  const { data } = await ambil<DaftarKabar>("/kabar");
  if (data.length === 0) {
    return (
      <p>Belum ada kabar. Perubahan dari laporanmu dan yang kamu dukung akan muncul di sini.</p>
    );
  }
  return (
    <>
      {/* Ditaruh setelah datanya diambil, supaya kabar baru sempat tampil dengan tandanya. */}
      <TandaiDibaca />
      <ul>
        {data.map((kabar) => (
          <BarisKabar key={kabar.id_histori} kabar={kabar} />
        ))}
      </ul>
    </>
  );
}

/** Kabar dari petugas untuk laporan milik siswa dan laporan yang didukungnya. */
export default function HalamanKabar() {
  return (
    <>
      <div>
        <TautanKembali href="/siswa" teks="Beranda" />
        <h1 className="text-2xl leading-tight font-semibold tracking-tight">Kabar</h1>
      </div>
      <Suspense fallback={<Memuat />}>
        <Daftar />
      </Suspense>
    </>
  );
}
