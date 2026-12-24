"use client";

import { cn } from "cn";
import { Bell, Clock, House, type LucideIcon, MapIcon, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type Menu = {
  href: string;
  teks: string;
  Ikon: LucideIcon;
  /** Alamat lain yang juga menandai menu ini aktif. */
  termasuk?: string[];
  /** Hanya ada di menu atas. Di HP, Kabar dibuka dari lonceng di Beranda. */
  hanyaLebar?: boolean;
};

const MENU: Menu[] = [
  { href: "/siswa", teks: "Beranda", Ikon: House },
  { href: "/siswa/denah", teks: "Denah", Ikon: MapIcon, termasuk: ["/siswa/lapor"] },
  { href: "/siswa/riwayat", teks: "Riwayat", Ikon: Clock, termasuk: ["/siswa/aspirasi"] },
  { href: "/siswa/kabar", teks: "Kabar", Ikon: Bell, hanyaLebar: true },
  { href: "/siswa/akun", teks: "Akun", Ikon: UserRound },
];

function sedangDibuka({ href, termasuk = [] }: Menu, pathname: string): boolean {
  // Halaman detail beralamat /siswa/aspirasi/12, jadi nomornya dibuang dulu.
  return [href, ...termasuk].includes(pathname.replace(/\/\d+$/, ""));
}

type Props = { pathname?: string };

function MenuAtas({ pathname = "" }: Props) {
  return (
    <header className="sticky top-0 z-30 hidden border-b bg-permukaan md:block">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-8">
        <Link
          href="/siswa"
          className="inline-flex min-h-11 items-center text-lg font-bold tracking-tight"
        >
          Pengaduan Sarana
        </Link>
        <nav aria-label="Menu utama" className="-mr-3.5 flex gap-1">
          {MENU.map((menu) => {
            const aktif = sedangDibuka(menu, pathname);
            return (
              <Link
                key={menu.href}
                href={menu.href}
                aria-current={aktif ? "page" : undefined}
                className={cn(
                  "inline-flex min-h-11 items-center rounded-md px-3.5",
                  aktif ? "bg-lembut font-semibold" : "font-medium hover:bg-latar",
                )}
              >
                {menu.teks}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

function MenuBawah({ pathname = "" }: Props) {
  // Halaman lapor punya tombol kirim di tempat yang sama.
  if (pathname === "/siswa/lapor") return null;
  return (
    <nav
      aria-label="Menu utama"
      className="fixed bottom-5 left-1/2 z-20 flex -translate-x-1/2 gap-2 rounded-full border bg-permukaan p-1.5 shadow-pil md:hidden"
    >
      {MENU.filter((menu) => !menu.hanyaLebar).map((menu) => {
        // Di HP, Kabar adalah bagian dari Beranda.
        const aktif =
          sedangDibuka(menu, pathname) || (menu.href === "/siswa" && pathname === "/siswa/kabar");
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

/**
 * Menu siswa: pil di bawah untuk HP, dan menu atas mulai dari lebar tablet. Yang tidak dipakai
 * disembunyikan dengan CSS. `pathname` kosong berarti belum ada yang ditandai aktif.
 */
export function DaftarMenuSiswa({ pathname }: Props) {
  return (
    <>
      <MenuAtas pathname={pathname} />
      <MenuBawah pathname={pathname} />
    </>
  );
}

/** Menu siswa dengan penanda halaman yang sedang dibuka. */
export function MenuSiswa() {
  return <DaftarMenuSiswa pathname={usePathname()} />;
}
