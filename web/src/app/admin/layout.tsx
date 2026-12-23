import { unstable_rethrow } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { ID_ISI, LewatiMenu } from "@/components/lewati-menu";
import { DaftarTautan, Navigasi } from "@/components/navigasi";
import { TombolKeluar } from "@/features/auth/tombol-keluar";
import { wajibRole } from "@/lib/api-server";

const MENU = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/aspirasi", label: "Aspirasi" },
  { href: "/admin/kategori", label: "Kategori" },
  { href: "/admin/siswa", label: "Siswa" },
];
const KELAS_MENU = "flex flex-wrap gap-1 lg:flex-col";

async function NamaAdmin() {
  try {
    const admin = await wajibRole("admin");
    return <p className="text-sm text-redup">{admin.nama}</p>;
  } catch (error) {
    // redirect() bekerja dengan melempar error, jadi error itu diteruskan. Selain itu berarti
    // backend bermasalah: namanya dikosongkan supaya menu dan pesan error tetap tampil.
    unstable_rethrow(error);
    return <p className="text-sm">&nbsp;</p>;
  }
}

/** Kerangka halaman admin: nama, menu, dan tombol keluar. Hanya bisa dibuka admin. */
export default function LayoutAdmin({ children }: { children: ReactNode }) {
  return (
    <div className="lg:flex">
      <LewatiMenu />
      <header className="border-b border-garis bg-permukaan px-4 py-3 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-60 lg:shrink-0 lg:flex-col lg:border-r lg:border-b-0 lg:py-6">
        <div className="flex items-center justify-between gap-4 lg:mb-6 lg:block lg:px-3">
          <div className="min-h-11 min-w-0 wrap-anywhere">
            <p className="font-bold">Pengaduan Sarana</p>
            <Suspense fallback={<p className="text-sm">&nbsp;</p>}>
              <NamaAdmin />
            </Suspense>
          </div>
          <div className="lg:hidden">
            <TombolKeluar />
          </div>
        </div>
        <div className="mt-3 lg:mt-0 lg:grow">
          <Suspense fallback={<DaftarTautan daftar={MENU} kelas={KELAS_MENU} />}>
            <Navigasi daftar={MENU} kelas={KELAS_MENU} />
          </Suspense>
        </div>
        <div className="hidden lg:block lg:px-3">
          <TombolKeluar />
        </div>
      </header>
      <main
        id={ID_ISI}
        tabIndex={-1}
        className="outline-none mx-auto w-full min-w-0 max-w-6xl px-4 py-6 lg:px-8"
      >
        {children}
      </main>
    </div>
  );
}
