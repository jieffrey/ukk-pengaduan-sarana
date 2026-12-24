import Link from "next/link";
import type { DetailAspirasi } from "@/lib/tipe";

/**
 * Keterangan untuk admin kalau barang yang sama di ruangan itu sudah beberapa kali dilaporkan.
 * Tulisannya "dilaporkan", bukan "rusak", karena beberapa laporan bisa tentang kejadian yang sama.
 */
export function LaporanBerulang({ aspirasi }: { aspirasi: DetailAspirasi }) {
  const { ket_kategori, id_kategori, nama_ruangan, id_ruangan, jumlah_berulang = 1 } = aspirasi;
  if (jumlah_berulang < 2) return null;
  return (
    <div className="rounded-lg border border-garis-tombol px-3.5 pt-2.5">
      <p className="wrap-anywhere">
        {ket_kategori} di {nama_ruangan} sudah {jumlah_berulang} kali dilaporkan dalam 6 bulan.
      </p>
      <Link
        href={`/admin/aspirasi?id_ruangan=${id_ruangan}&id_kategori=${id_kategori}`}
        className="inline-flex min-h-11 items-center font-medium text-aksi underline underline-offset-4"
      >
        Lihat riwayatnya
      </Link>
    </div>
  );
}
