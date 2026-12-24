import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { TeksTautan } from "./tanda-memuat";

type Props = {
  meta: { total: number; halaman: number; per_halaman: number };
  /** Membuat alamat untuk nomor halaman tertentu, termasuk filter yang sedang dipakai. */
  buatHref: (halaman: number) => string;
};

const TOMBOL = buttonVariants({ variant: "outline" });

/** Keterangan jumlah data, dan tautan ke halaman sebelum dan sesudahnya kalau tidak muat semua. */
export function PindahHalaman({ meta, buatHref }: Props) {
  const { total, halaman, per_halaman: perHalaman } = meta;
  const jumlahHalaman = Math.ceil(total / perHalaman);
  const awal = (halaman - 1) * perHalaman + 1;
  return (
    <nav
      aria-label="Pindah halaman"
      className="flex min-h-11 flex-wrap items-center justify-between gap-3"
    >
      <span className="text-redup">
        {awal} sampai {Math.min(halaman * perHalaman, total)} dari {total}
      </span>
      {jumlahHalaman > 1 && (
        <span className="flex gap-2">
          {halaman > 1 && (
            <Link href={buatHref(halaman - 1)} className={TOMBOL}>
              <TeksTautan teks="Sebelumnya" />
            </Link>
          )}
          {halaman < jumlahHalaman && (
            <Link href={buatHref(halaman + 1)} className={TOMBOL}>
              <TeksTautan teks="Berikutnya" />
            </Link>
          )}
        </span>
      )}
    </nav>
  );
}

/**
 * Membaca nomor halaman dari alamat.
 * Input: nilai searchParams. Output: nomor halaman, atau 1 kalau isinya tidak masuk akal.
 */
export function bacaHalaman(nilai: string | string[] | undefined): number {
  const angka = Number(nilai);
  return Number.isInteger(angka) && angka >= 1 && angka <= 999_999 ? angka : 1;
}
