import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { Memuat } from "@/components/pesan";
import { GrafikBatang } from "@/features/dashboard/grafik-batang";
import { HealthStatus } from "@/features/health/health-status";
import { ambil } from "@/lib/api-server";
import { formatBulan } from "@/lib/format";
import type { Dashboard } from "@/lib/tipe";

export const metadata: Metadata = { title: "Dasbor" };

async function Ringkasan() {
  const { data } = await ambil<{ data: Dashboard }>("/dashboard");
  const { menunggu_terlama: terlama } = data;

  return (
    <div className="space-y-8">
      <p>
        {data.masuk_bulan_ini} aspirasi masuk dan {data.selesai_bulan_ini} selesai pada{" "}
        {formatBulan(data.bulan)}.
      </p>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <GrafikBatang
          judul="Belum selesai"
          baris={[
            {
              label: "Menunggu",
              jumlah: data.menunggu,
              href: "/admin/aspirasi?status=Menunggu",
              warna: "bg-menunggu",
            },
            {
              label: "Diproses",
              jumlah: data.proses,
              href: "/admin/aspirasi?status=Proses",
              warna: "bg-proses",
            },
          ]}
        />
        <GrafikBatang
          judul="Per kategori, 6 bulan terakhir"
          baris={data.per_kategori.map((baris) => ({
            label: baris.ket_kategori,
            jumlah: baris.jumlah,
            href: `/admin/aspirasi?id_kategori=${baris.id_kategori}`,
            warna: "bg-aksi",
          }))}
        />
      </div>

      <section>
        <h2 className="mb-2 text-lg font-bold">Menunggu paling lama</h2>
        {terlama ? (
          <Link
            href={`/admin/aspirasi/${terlama.id_aspirasi}`}
            className="font-bold text-aksi underline underline-offset-4"
          >
            {terlama.lokasi}, {terlama.hari} hari
          </Link>
        ) : (
          <p>Tidak ada aspirasi yang menunggu.</p>
        )}
      </section>
    </div>
  );
}

/** Dashboard admin: ringkasan bulan ini dan status sistem. */
export default function HalamanDashboard() {
  return (
    <>
      <KepalaHalaman judul="Dasbor" />
      <Suspense fallback={<Memuat />}>
        <Ringkasan />
      </Suspense>
      <div className="mt-8 max-w-md">
        <HealthStatus />
      </div>
    </>
  );
}
