import Link from "next/link";
import { formatTanggal } from "@/lib/format";
import type { Aspirasi } from "@/lib/tipe";
import { JejakRingkas } from "./jejak";

const KEPALA = "px-3 py-3 text-sm font-semibold text-redup";
const SEL = "block md:table-cell md:px-3 md:py-3 md:align-top";

/** Tabel aspirasi untuk admin. Di layar sempit tiap baris disusun ke bawah. */
export function TabelAspirasi({ daftar }: { daftar: Aspirasi[] }) {
  return (
    <table className="block w-full border-y border-garis bg-permukaan md:table">
      <thead className="sr-only md:not-sr-only md:table-header-group">
        <tr className="border-b border-garis text-left">
          <th className={KEPALA}>Tanggal</th>
          <th className={KEPALA}>Siswa</th>
          <th className={KEPALA}>Kategori</th>
          <th className={KEPALA}>Lokasi dan keterangan</th>
          <th className={KEPALA}>Status</th>
        </tr>
      </thead>
      <tbody className="block divide-y divide-garis md:table-row-group">
        {daftar.map((aspirasi) => (
          <tr key={aspirasi.id_aspirasi} className="block space-y-1 p-3 md:table-row md:p-0">
            <td className={`${SEL} text-sm whitespace-nowrap text-redup md:text-base md:text-teks`}>
              {formatTanggal(aspirasi.dibuat_pada)}
            </td>
            <td className={`${SEL} wrap-anywhere md:min-w-28`}>
              {aspirasi.nama_siswa}
              <span className="text-sm text-redup md:block">
                <span className="md:hidden">, </span>
                {aspirasi.kelas}
              </span>
            </td>
            <td className={`${SEL} wrap-anywhere md:min-w-28`}>{aspirasi.ket_kategori}</td>
            <td className={`${SEL} wrap-anywhere md:max-w-xs`}>
              <Link
                href={`/admin/aspirasi/${aspirasi.id_aspirasi}`}
                className="inline-block max-w-full py-1 font-bold text-utama underline underline-offset-4 md:py-0"
              >
                {aspirasi.lokasi}
              </Link>
              <span className="line-clamp-2 text-sm">{aspirasi.ket}</span>
            </td>
            <td className={SEL}>
              <JejakRingkas status={aspirasi.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
