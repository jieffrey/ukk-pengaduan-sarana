import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Memuat } from "@/components/pesan";
import { GrafikBatang } from "@/features/dashboard/grafik-batang";
import { HealthStatus } from "@/features/health/health-status";
import { ambil } from "@/lib/api-server";
import { formatBulan, formatTanggal } from "@/lib/format";
import type { Dashboard, Status } from "@/lib/tipe";

export const metadata: Metadata = { title: "Dashboard" };

const WARNA_STATUS: Record<Status, string> = {
  Menunggu: "bg-menunggu",
  Proses: "bg-proses",
  Selesai: "bg-selesai",
};

async function Ringkasan() {
  const { data } = await ambil<{ data: Dashboard }>("/dashboard");
  const total = data.per_status.reduce((jumlah, baris) => jumlah + baris.jumlah, 0);
  const alamatDaftar = `/admin/aspirasi?bulan=${data.bulan}`;

  return (
    <div className="space-y-8">
      <p>
        {total} aspirasi dikirim pada {formatBulan(data.bulan)}.
      </p>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        <GrafikBatang
          judul="Per status bulan ini"
          baris={data.per_status.map((baris) => ({
            label: baris.status,
            jumlah: baris.jumlah,
            href: `${alamatDaftar}&status=${baris.status}`,
            warna: WARNA_STATUS[baris.status],
          }))}
        />
        <GrafikBatang
          judul="Per kategori bulan ini"
          baris={data.per_kategori.map((baris) => ({
            label: baris.ket_kategori,
            jumlah: baris.jumlah,
            href: `${alamatDaftar}&id_kategori=${baris.id_kategori}`,
            warna: "bg-utama",
          }))}
        />
      </div>

      <section>
        <h2 className="mb-2 text-lg font-bold">Menunggu paling lama</h2>
        {data.menunggu_terlama.length === 0 ? (
          <p className="border-y border-garis py-6">Tidak ada aspirasi yang menunggu.</p>
        ) : (
          <ul className="divide-y divide-garis border-y border-garis bg-permukaan">
            {data.menunggu_terlama.map((aspirasi) => (
              <li key={aspirasi.id_aspirasi}>
                <Link
                  href={`/admin/aspirasi/${aspirasi.id_aspirasi}`}
                  className="grid grid-cols-1 gap-x-4 px-3 py-3 hover:bg-utama-muda sm:grid-cols-[minmax(0,1fr)_12rem_7rem]"
                >
                  <span className="font-bold">
                    {aspirasi.ket_kategori}, {aspirasi.lokasi}
                  </span>
                  <span>{aspirasi.nama_siswa}</span>
                  <span className="text-redup sm:text-right">
                    {formatTanggal(aspirasi.dibuat_pada)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

/** Dashboard admin: ringkasan bulan ini dan status sistem. */
export default function HalamanDashboard() {
  return (
    <>
      <h1 className="mb-2 text-2xl font-bold">Dashboard</h1>
      <Suspense fallback={<Memuat />}>
        <Ringkasan />
      </Suspense>
      <div className="mt-8 max-w-md">
        <HealthStatus />
      </div>
    </>
  );
}
