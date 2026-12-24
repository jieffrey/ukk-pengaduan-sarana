import { cn } from "cn";
import Link from "next/link";
import type { ReactNode } from "react";
import { HealthStatus } from "@/features/health/health-status";
import { formatAngka } from "@/lib/format";
import { ambilDashboard } from "./ambil-dashboard";

type Props = {
  label: string;
  angka: ReactNode;
  catatan: ReactNode;
  /** Halaman yang dibuka saat kartunya ditekan. */
  href?: string;
  warna?: string;
};

const KOTAK = "block rounded-xl border bg-permukaan px-4 py-4.5 sm:px-5";

function KartuAngka({ label, angka, catatan, href, warna }: Props) {
  const isi = (
    <>
      <span className="block text-[13px] font-medium text-redup">{label}</span>
      <strong
        className={cn(
          "mt-1.5 mb-0.5 block text-2xl leading-[1.1] font-bold tracking-tight sm:text-[32px]",
          warna,
        )}
      >
        {angka}
      </strong>
      <span className="block text-[13px] text-redup">{catatan}</span>
    </>
  );
  if (!href) return <div className={KOTAK}>{isi}</div>;
  return (
    <Link href={href} className={cn(KOTAK, "hover:border-garis-isian")}>
      {isi}
    </Link>
  );
}

function bandingkan(bulanIni: number | null, bulanLalu: number | null): ReactNode {
  if (bulanIni === null) return "Belum ada yang selesai bulan ini";
  if (bulanLalu === null) return "Belum ada pembanding bulan lalu";
  const selisih = Math.round((bulanLalu - bulanIni) * 10) / 10;
  if (selisih === 0) return "Sama seperti bulan lalu";
  if (selisih < 0) return `${formatAngka(-selisih)} hari lebih lama`;
  return <span className="text-selesai-teks">{formatAngka(selisih)} hari lebih cepat</span>;
}

/** Empat angka utama di atas dasbor. Kalau gagal, diganti status backend dan database. */
export async function AngkaUtama({ rentang }: { rentang: number }) {
  const data = await ambilDashboard(rentang);
  if (!data) return <HealthStatus />;
  const { menunggu_terlama: terlama, rata_rata_hari: rataRata } = data;
  return (
    <div className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
      <KartuAngka
        label="Menunggu"
        angka={data.menunggu}
        warna="text-menunggu-teks"
        href="/admin/aspirasi?status=Menunggu"
        catatan={
          terlama
            ? `Paling lama ${terlama.hari} hari, ${terlama.nama_ruangan ?? terlama.lokasi}`
            : "Tidak ada yang menunggu"
        }
      />
      <KartuAngka
        label="Diproses"
        angka={data.proses}
        href="/admin/aspirasi?status=Proses"
        catatan={`${data.selesai_minggu_ini} selesai minggu ini`}
      />
      <KartuAngka
        label="Selesai bulan ini"
        angka={data.selesai_bulan_ini}
        catatan={`${data.masuk_bulan_ini} laporan masuk`}
      />
      <KartuAngka
        label="Rata-rata beres"
        angka={rataRata.bulan_ini === null ? "-" : `${formatAngka(rataRata.bulan_ini)} hari`}
        catatan={bandingkan(rataRata.bulan_ini, rataRata.bulan_lalu)}
      />
    </div>
  );
}

/** Pengganti sementara selama angkanya diambil, setinggi kartu aslinya supaya halaman tidak geser. */
export function AngkaUtamaMemuat() {
  return (
    <div role="status" className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
      {["Menunggu", "Diproses", "Selesai bulan ini", "Rata-rata beres"].map((label) => (
        <KartuAngka key={label} label={label} angka="-" catatan="Memuat..." />
      ))}
    </div>
  );
}
