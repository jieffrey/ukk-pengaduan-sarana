import { unstable_rethrow } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { ID_ISI, LewatiMenu } from "@/components/lewati-menu";
import { DaftarMenu, MenuAdmin } from "@/features/admin/menu-admin";
import { MenuGeser } from "@/features/admin/menu-geser";
import { PantauPerubahan } from "@/features/admin/pantau-perubahan";
import { TombolKeluar } from "@/features/auth/tombol-keluar";
import { wajibRole } from "@/lib/api-server";
import { inisial } from "@/lib/format";

async function NamaAdmin() {
  let nama = "";
  try {
    nama = (await wajibRole("admin")).nama;
  } catch (error) {
    // redirect() bekerja dengan melempar error, jadi error itu diteruskan. Selain itu berarti
    // backend bermasalah: namanya dikosongkan supaya menu dan pesan error tetap tampil.
    unstable_rethrow(error);
  }
  return (
    <div className="flex min-h-9 items-center gap-2.5 px-3">
      {nama && (
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-full bg-tua text-[13px] font-semibold text-permukaan"
        >
          {inisial(nama)}
        </span>
      )}
      <span className="min-w-0 font-semibold wrap-anywhere">{nama}</span>
    </div>
  );
}

function AkunAdmin() {
  return (
    <div className="space-y-1.5">
      <Suspense fallback={<div className="min-h-9" />}>
        <NamaAdmin />
      </Suspense>
      <TombolKeluar />
    </div>
  );
}

/** Kerangka halaman admin. Sidebar jadi menu geser di layar kecil. Hanya bisa dibuka admin. */
export default function LayoutAdmin({ children }: { children: ReactNode }) {
  return (
    <div className="text-sm lg:flex">
      <LewatiMenu />
      <PantauPerubahan path="/aspirasi/penanda" />
      <header className="sticky top-0 z-30 flex items-center gap-1 border-b bg-permukaan px-2 py-1.5 lg:hidden print:hidden">
        <MenuGeser akun={<AkunAdmin />} />
        <p className="text-lg font-bold tracking-tight">Pengaduan Sarana</p>
      </header>
      <aside className="sticky top-0 hidden h-dvh w-58 shrink-0 flex-col gap-5.5 overflow-y-auto border-r bg-permukaan px-4 py-5.5 lg:flex print:hidden">
        <p className="px-3 text-lg font-bold tracking-tight">Pengaduan Sarana</p>
        <Suspense fallback={<DaftarMenu />}>
          <MenuAdmin />
        </Suspense>
        <div className="mt-auto">
          <AkunAdmin />
        </div>
      </aside>
      <main
        id={ID_ISI}
        tabIndex={-1}
        className="mx-auto w-full max-w-7xl min-w-0 grow space-y-5 px-4 py-5 outline-none sm:px-6 lg:px-8 lg:py-7 print:p-0"
      >
        {children}
      </main>
    </div>
  );
}
