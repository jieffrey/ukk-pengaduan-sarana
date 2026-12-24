import { unstable_rethrow } from "next/navigation";
import { type ReactNode, Suspense } from "react";
import { ID_ISI, LewatiMenu } from "@/components/lewati-menu";
import { DaftarMenuSiswa, MenuSiswa } from "@/features/siswa/menu-siswa";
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

/**
 * Kerangka halaman siswa. Di HP satu kolom dengan menu di bawah, di layar lebar menunya di atas dan
 * isinya memakai lebar layar. Hanya bisa dibuka siswa.
 */
export default function LayoutSiswa({ children }: { children: ReactNode }) {
  return (
    <div className="bg-permukaan text-sm md:flex md:min-h-dvh md:flex-col md:bg-latar">
      <LewatiMenu />
      <Suspense fallback={null}>
        <HanyaSiswa />
      </Suspense>
      <Suspense fallback={<DaftarMenuSiswa />}>
        <MenuSiswa />
      </Suspense>
      <main
        id={ID_ISI}
        tabIndex={-1}
        className="mx-auto flex min-h-dvh max-w-lg flex-col gap-4.5 px-4.5 pt-6 pb-28 outline-none md:min-h-0 md:w-full md:max-w-6xl md:grow md:gap-5 md:px-8 md:py-8"
      >
        {children}
      </main>
    </div>
  );
}
