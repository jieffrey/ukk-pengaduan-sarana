import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { Landing } from "@/features/landing/landing";
import { ambilAkun, BERANDA } from "@/lib/api-server";

async function ArahkanSesuaiRole() {
  const akun = await ambilAkun().catch(() => null);
  if (akun) redirect(BERANDA[akun.role]);
  // Cookie-nya sudah tidak berlaku, atau backend mati.
  return <Landing />;
}

/** Tujuan `/` untuk pengguna yang membawa cookie login. Mengarahkannya ke beranda sesuai role. */
export default function HalamanBeranda() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-sm px-4 py-10">
          <Memuat />
        </main>
      }
    >
      <ArahkanSesuaiRole />
    </Suspense>
  );
}
