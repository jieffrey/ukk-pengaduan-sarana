import { type ReactNode, Suspense } from "react";
import { DaftarTautan, Navigasi } from "@/components/navigasi";
import { TombolKeluar } from "@/features/auth/tombol-keluar";
import { wajibRole } from "@/lib/api-server";

const MENU = [
  { href: "/siswa", label: "Aspirasi saya" },
  { href: "/siswa/kirim", label: "Kirim aspirasi" },
];

async function NamaSiswa() {
  const siswa = await wajibRole("siswa");
  return (
    <p className="text-sm text-redup">
      {siswa.nama}, {siswa.kelas}
    </p>
  );
}

export default function LayoutSiswa({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="border-b border-garis bg-permukaan">
        <div className="mx-auto max-w-2xl px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="min-h-11">
              <p className="font-bold">Pengaduan Sarana</p>
              <Suspense fallback={<p className="text-sm">&nbsp;</p>}>
                <NamaSiswa />
              </Suspense>
            </div>
            <TombolKeluar />
          </div>
          <div className="mt-3">
            <Suspense fallback={<DaftarTautan daftar={MENU} kelas="flex gap-2" />}>
              <Navigasi daftar={MENU} kelas="flex gap-2" />
            </Suspense>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-2xl px-4 py-6">{children}</main>
    </>
  );
}
