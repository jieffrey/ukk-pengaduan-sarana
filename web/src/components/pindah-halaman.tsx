import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { TeksTautan } from "./tanda-memuat";

type Props = {
  meta: { total: number; halaman: number; per_halaman: number };
  /** Membuat alamat untuk nomor halaman tertentu, termasuk filter yang sedang dipakai. */
  buatHref: (halaman: number) => string;
};

/** Tautan ke halaman sebelum dan sesudahnya. Tidak tampil kalau semua data muat di satu halaman. */
export function PindahHalaman({ meta, buatHref }: Props) {
  const jumlahHalaman = Math.ceil(meta.total / meta.per_halaman);
  if (jumlahHalaman <= 1) return null;

  return (
    <nav aria-label="Pindah halaman" className="mt-6 flex items-center justify-between gap-3">
      {meta.halaman > 1 ? (
        <Link href={buatHref(meta.halaman - 1)} className={buttonVariants({ variant: "outline" })}>
          <TeksTautan teks="Sebelumnya" />
        </Link>
      ) : (
        <span />
      )}
      <span>
        Halaman {meta.halaman} dari {jumlahHalaman}
      </span>
      {meta.halaman < jumlahHalaman ? (
        <Link href={buatHref(meta.halaman + 1)} className={buttonVariants({ variant: "outline" })}>
          <TeksTautan teks="Berikutnya" />
        </Link>
      ) : (
        <span />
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
