import Link from "next/link";
import { LabelStatus } from "@/components/label-status";
import { PetakRuangan } from "@/components/petak-ruangan";
import { hariLalu } from "@/lib/format";
import { ambilDashboard } from "./ambil-dashboard";
import { GrafikKategori } from "./grafik-kategori";
import { GrafikLaporan } from "./grafik-laporan";
import { KartuGagal, KartuKosong } from "./kartu";

type Props = { rentang: number };

/** Isi kartu grafik laporan masuk dan selesai. */
export async function IsiGrafikLaporan({ rentang }: Props) {
  const data = await ambilDashboard(rentang);
  if (!data) return <KartuGagal />;
  if (data.per_bulan.every(({ masuk, selesai }) => masuk + selesai === 0)) {
    return <KartuKosong>Belum ada laporan dalam {rentang} bulan terakhir.</KartuKosong>;
  }
  return <GrafikLaporan perBulan={data.per_bulan} />;
}

/** Isi kartu grafik per kategori. */
export async function IsiGrafikKategori({ rentang }: Props) {
  const data = await ambilDashboard(rentang);
  if (!data) return <KartuGagal />;
  if (data.per_kategori.every(({ jumlah }) => jumlah === 0)) {
    return <KartuKosong>Belum ada laporan dalam {rentang} bulan terakhir.</KartuKosong>;
  }
  return <GrafikKategori perKategori={data.per_kategori} />;
}

/** Isi kartu laporan terbaru. */
export async function IsiTerbaru({ rentang }: Props) {
  const data = await ambilDashboard(rentang);
  if (!data) return <KartuGagal />;
  if (data.terbaru.length === 0) return <KartuKosong>Belum ada laporan.</KartuKosong>;
  return (
    <ul className="-my-1.5 divide-y">
      {data.terbaru.map((aspirasi) => (
        <li key={aspirasi.id_aspirasi}>
          <Link
            href={`/admin/aspirasi/${aspirasi.id_aspirasi}`}
            className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3.5 gap-y-1.5 rounded-md py-2.75 hover:bg-latar sm:grid-cols-[auto_minmax(0,1fr)_auto]"
          >
            <PetakRuangan label={aspirasi.label_ruangan} className="bg-tua text-permukaan" />
            <span>
              <strong className="line-clamp-2 font-semibold wrap-anywhere sm:line-clamp-1">
                {aspirasi.ket}
              </strong>
              <span className="block text-[13px] text-redup">
                {aspirasi.nama_siswa}, {hariLalu(aspirasi.dibuat_pada)}
              </span>
            </span>
            {/* Di layar kecil statusnya pindah ke bawah tulisan. */}
            <span className="max-sm:col-start-2">
              <LabelStatus status={aspirasi.status} />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Isi kartu ruangan yang paling sering dilaporkan. */
export async function IsiTersering({ rentang }: Props) {
  const data = await ambilDashboard(rentang);
  if (!data) return <KartuGagal />;
  const daftar = data.ruangan_tersering;
  const terbanyak = daftar[0]?.jumlah;
  if (!terbanyak) {
    return <KartuKosong>Belum ada laporan dalam {rentang} bulan terakhir.</KartuKosong>;
  }
  return (
    <ul className="-my-1.5">
      {daftar.map(({ id_ruangan, nama, jumlah }) => (
        <li key={id_ruangan}>
          <Link
            href={`/admin/aspirasi?id_ruangan=${id_ruangan}`}
            className="grid min-h-9 grid-cols-[7rem_minmax(0,1fr)_1.5rem] items-center gap-3 rounded-md hover:bg-latar"
          >
            <strong className="font-semibold wrap-anywhere">{nama}</strong>
            <span aria-hidden="true" className="h-2 overflow-hidden rounded-full bg-lembut">
              <span
                className="block h-full rounded-full bg-chart-1"
                style={{ width: `${(jumlah / terbanyak) * 100}%` }}
              />
            </span>
            <span className="text-right font-semibold">{jumlah}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
