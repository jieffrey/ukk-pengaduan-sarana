import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { ambilAkun, BERANDA } from "@/lib/api-server";

async function ArahkanSesuaiRole(): Promise<null> {
  // Kalau backend mati, pengguna diarahkan ke form login dan pesannya muncul di sana.
  const akun = await ambilAkun().catch(() => null);
  redirect(akun ? BERANDA[akun.role] : "/login");
}

/** Halaman `/`. Mengarahkan pengguna ke beranda sesuai role, atau ke halaman masuk. */
export default function HalamanAwal() {
  return (
    <main className="mx-auto max-w-sm px-4 py-10">
      <Suspense fallback={<Memuat />}>
        <ArahkanSesuaiRole />
      </Suspense>
    </main>
  );
}
