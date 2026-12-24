import Link from "next/link";
import { LabelStatus } from "@/components/label-status";
import { Table, TableCell, TableHead, TableRow } from "@/components/ui/table";
import { formatTanggal } from "@/lib/format";
import type { Aspirasi } from "@/lib/tipe";

/** Tabel aspirasi untuk admin. Seluruh barisnya bisa ditekan untuk membuka detail. */
export function TabelAspirasi({ daftar }: { daftar: Aspirasi[] }) {
  return (
    <Table className="min-w-190">
      <thead>
        <TableRow>
          <TableHead className="w-[12%]">Tanggal</TableHead>
          <TableHead className="w-[15%]">Ruangan</TableHead>
          <TableHead>Kerusakan</TableHead>
          <TableHead className="w-[20%]">Siswa</TableHead>
          <TableHead className="w-[11%]">Saya juga</TableHead>
          <TableHead className="w-[14%]">Status</TableHead>
        </TableRow>
      </thead>
      <tbody>
        {daftar.map((aspirasi) => (
          <TableRow key={aspirasi.id_aspirasi} className="hover:bg-latar">
            <TableCell className="whitespace-nowrap text-redup">
              {formatTanggal(aspirasi.dibuat_pada)}
            </TableCell>
            <TableCell className="font-semibold wrap-break-word">
              {/* after:inset-0 membuat tautan ini menutupi seluruh baris. */}
              <Link
                href={`/admin/aspirasi/${aspirasi.id_aspirasi}`}
                className="after:absolute after:inset-0"
              >
                {aspirasi.nama_ruangan ?? aspirasi.lokasi}
              </Link>
            </TableCell>
            <TableCell className="wrap-anywhere">
              <span className="block font-medium">{aspirasi.ket_kategori}</span>
              <span className="line-clamp-1 text-[13px] text-redup">{aspirasi.ket}</span>
            </TableCell>
            <TableCell className="wrap-break-word">
              {aspirasi.nama_siswa}
              <span className="block text-[13px] text-redup">{aspirasi.kelas}</span>
            </TableCell>
            <TableCell className="font-semibold">{aspirasi.jumlah_dukungan}</TableCell>
            <TableCell>
              <LabelStatus status={aspirasi.status} />
            </TableCell>
          </TableRow>
        ))}
      </tbody>
    </Table>
  );
}
