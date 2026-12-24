"use client";

import { cn } from "cn";
import { Clock, House, MapIcon, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { href: "/siswa", teks: "Beranda", Ikon: House, halaman: ["/siswa", "/siswa/kabar"] },
  { href: "/siswa/denah", teks: "Denah", Ikon: MapIcon, halaman: ["/siswa/denah"] },
  {
    href: "/siswa/riwayat",
    teks: "Riwayat",
    Ikon: Clock,
    halaman: ["/siswa/riwayat", "/siswa/aspirasi"],
  },
  { href: "/siswa/akun", teks: "Akun", Ikon: UserRound, halaman: ["/siswa/akun"] },
];

/** Menu siswa berbentuk pil yang melayang di bawah. `pathname` kosong berarti belum ada yang aktif. */
export function DaftarMenuBawah({ pathname = "" }: { pathname?: string }) {
  // Halaman lapor punya tombol kirim di tempat yang sama.
  if (pathname === "/siswa/lapor") return null;

  // Halaman detail beralamat /siswa/aspirasi/12, jadi nomornya dibuang dulu.
  const halaman = pathname.replace(/\/\d+$/, "");
  return (
    <nav
      aria-label="Menu utama"
      className="fixed bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2 rounded-full border bg-permukaan p-1.5 shadow-pil"
    >
      {MENU.map((menu) => {
        const aktif = menu.halaman.includes(halaman);
        return (
          <Link
            key={menu.href}
            href={menu.href}
            aria-label={menu.teks}
            title={menu.teks}
            aria-current={aktif ? "page" : undefined}
            className={cn(
              "grid size-12 place-items-center rounded-full",
              aktif ? "bg-teks text-permukaan" : "hover:bg-lembut",
            )}
          >
            <menu.Ikon aria-hidden="true" className="size-5.25" />
          </Link>
        );
      })}
    </nav>
  );
}

/** Menu bawah dengan penanda halaman yang sedang dibuka. */
export function MenuBawah() {
  return <DaftarMenuBawah pathname={usePathname()} />;
}
