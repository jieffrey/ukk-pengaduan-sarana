"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type Tautan = { href: string; label: string };

function cariAktif(daftar: Tautan[], pathname: string): string | undefined {
  // Alamat terpanjang yang cocok menang, supaya /admin tidak ikut aktif saat membuka /admin/siswa.
  return daftar
    .map((tautan) => tautan.href)
    .filter((href) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.length - a.length)[0];
}

/** Menu dengan penanda halaman yang sedang dibuka. */
export function Navigasi({ daftar, kelas }: { daftar: Tautan[]; kelas: string }) {
  return <DaftarTautan daftar={daftar} kelas={kelas} aktif={cariAktif(daftar, usePathname())} />;
}

/** Menu yang sama tanpa penanda, ditampilkan selama alamat halaman belum diketahui. */
export function DaftarTautan({
  daftar,
  kelas,
  aktif,
}: {
  daftar: Tautan[];
  kelas: string;
  aktif?: string;
}) {
  return (
    <nav aria-label="Menu utama">
      <ul className={kelas}>
        {daftar.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={href === aktif ? "page" : undefined}
              className="flex min-h-11 items-center rounded-md px-3 font-semibold hover:bg-utama-muda aria-[current=page]:bg-utama aria-[current=page]:text-permukaan"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
