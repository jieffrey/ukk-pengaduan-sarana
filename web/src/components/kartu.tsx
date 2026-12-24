import { cn } from "cn";
import type { ReactNode } from "react";

type Props = { judul?: string; className?: string; children: ReactNode };

/** Kotak putih untuk satu bagian halaman. Judulnya boleh kosong. */
export function Kartu({ judul, className, children }: Props) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col gap-3.5 rounded-xl border bg-permukaan px-5.5 py-5",
        className,
      )}
    >
      {judul && <h2 className="text-base font-semibold">{judul}</h2>}
      {children}
    </section>
  );
}
