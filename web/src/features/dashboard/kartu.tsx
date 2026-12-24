import type { ReactNode } from "react";
import { TombolMuatUlang } from "@/components/tombol-muat-ulang";

/** Kotak putih dengan judul, untuk satu bagian dasbor. */
export function Kartu({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <section className="flex min-w-0 flex-col gap-3.5 rounded-xl border bg-permukaan px-5.5 py-5">
      <h2 className="text-base font-semibold">{judul}</h2>
      {children}
    </section>
  );
}

const TENGAH =
  "grid min-h-57.5 grow content-center justify-items-center gap-3 text-center text-redup";

/** Isi kartu selama datanya sedang diambil. */
export function KartuMemuat() {
  return (
    <p role="status" className={TENGAH}>
      Memuat...
    </p>
  );
}

/** Isi kartu kalau belum ada data. */
export function KartuKosong({ children }: { children: ReactNode }) {
  return <p className={TENGAH}>{children}</p>;
}

/** Isi kartu kalau datanya gagal diambil. */
export function KartuGagal() {
  return (
    <div role="alert" className={TENGAH}>
      <p>Data tidak bisa dimuat. Pastikan backend sudah jalan, lalu coba lagi.</p>
      <TombolMuatUlang />
    </div>
  );
}
