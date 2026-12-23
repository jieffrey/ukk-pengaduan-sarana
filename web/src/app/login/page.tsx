import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { FormLogin } from "@/features/auth/form-login";
import { ambilAkun, BERANDA } from "@/lib/api-server";

export const metadata: Metadata = { title: "Masuk" };

async function LewatiKalauSudahMasuk() {
  // Kalau backend mati, form tetap ditampilkan dan pesannya muncul saat tombol Masuk ditekan.
  const akun = await ambilAkun().catch(() => null);
  if (akun) redirect(BERANDA[akun.role]);
  return null;
}

/** Halaman masuk. Pengguna yang sudah masuk diarahkan ke berandanya. */
export default function HalamanLogin() {
  return (
    <main className="mx-auto max-w-sm px-4 py-10">
      <h1 className="mb-6 text-2xl font-bold">Pengaduan Sarana Sekolah</h1>
      <Suspense fallback={null}>
        <LewatiKalauSudahMasuk />
      </Suspense>
      <FormLogin beranda={BERANDA} />
    </main>
  );
}
