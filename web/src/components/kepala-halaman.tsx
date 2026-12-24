import type { ReactNode } from "react";

/** Judul halaman, dengan tombol atau pilihan di sebelah kanannya. */
export function KepalaHalaman({ judul, children }: { judul: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h1 className="min-w-0 text-2xl leading-tight font-semibold tracking-tight sm:text-[28px]">
        {judul}
      </h1>
      {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
    </div>
  );
}
