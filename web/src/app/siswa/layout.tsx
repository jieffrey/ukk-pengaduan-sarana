import { unstable_rethrow } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { ID_ISI, LewatiMenu } from "@/components/lewati-menu";
import { DaftarMenuBawah, MenuBawah } from "@/components/menu-bawah";
import { wajibRole } from "@/lib/api-server";

async function HanyaSiswa() {
  try {
    await wajibRole("siswa");
  } catch (error) {
    // redirect() bekerja dengan melempar error, jadi error itu diteruskan. Selain itu berarti
    // backend bermasalah, dan pesannya ditampilkan oleh halaman yang dibuka.
    unstable_rethrow(error);
  }
  return null;
}

/** Kerangka halaman siswa: satu kolom dengan menu di bawah. Hanya bisa dibuka siswa. */
export default function LayoutSiswa({ children }: { children: ReactNode }) {
  return (
    <div className="bg-permukaan text-sm">
      <LewatiMenu />
      <Suspense fallback={null}>
        <HanyaSiswa />
      </Suspense>
      <main
        id={ID_ISI}
        tabIndex={-1}
        className="mx-auto flex min-h-dvh max-w-lg flex-col gap-4.5 px-4.5 pt-6 pb-28 outline-none"
      >
        {children}
      </main>
      <Suspense fallback={<DaftarMenuBawah />}>
        <MenuBawah />
      </Suspense>
    </div>
  );
}
