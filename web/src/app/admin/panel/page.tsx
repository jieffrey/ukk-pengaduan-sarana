import type { Metadata } from "next";
import { Suspense } from "react";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { MuatUlangSaatKembali } from "@/components/muat-ulang-saat-kembali";
import { Memuat } from "@/components/pesan";
import { PantauPerubahan } from "@/features/admin/pantau-perubahan";
import { KelolaPerangkat } from "@/features/perangkat/kelola-perangkat";
import { ambil } from "@/lib/api-server";
import type { Gedung, Perangkat } from "@/lib/tipe";

export const metadata: Metadata = { title: "Panel" };

async function Isi() {
  const [{ data: daftar }, { data: gedung }] = await Promise.all([
    ambil<{ data: Perangkat[] }>("/perangkat"),
    ambil<{ data: Gedung[] }>("/ruangan"),
  ]);
  // Lorong tidak punya nama, dan satu ruangan hanya boleh punya satu panel.
  const terpasang = daftar.map((panel) => panel.id_ruangan);
  const daftarGedung = gedung.map((g) => ({
    ...g,
    ruangan: g.ruangan.filter((r) => r.nama && !terpasang.includes(r.id_ruangan)),
  }));
  return <KelolaPerangkat daftar={daftar} daftarGedung={daftarGedung} />;
}

/** Halaman kelola panel lapor di ruangan. */
export default function HalamanPanel() {
  return (
    <Suspense
      fallback={
        <>
          <KepalaHalaman judul="Panel" />
          <Memuat />
        </>
      }
    >
      <Isi />
      <MuatUlangSaatKembali />
      <PantauPerubahan path="/perangkat" />
    </Suspense>
  );
}
