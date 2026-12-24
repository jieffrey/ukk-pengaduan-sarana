import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { TautanKembali } from "@/components/tautan-kembali";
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
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-6 px-4 py-8">
      <Suspense fallback={null}>
        <LewatiKalauSudahMasuk />
      </Suspense>
      <div>
        <TautanKembali href="/" teks="Halaman awal" />
        <h1 className="mt-2 text-2xl font-bold tracking-tight">Pengaduan Sarana</h1>
        <p className="mt-1 text-redup">
          Laporkan sarana sekolah yang rusak, lalu pantau perbaikannya.
        </p>
      </div>
      <div className="rounded-xl border bg-permukaan p-5">
        <FormLogin beranda={BERANDA} />
      </div>
    </main>
  );
}
