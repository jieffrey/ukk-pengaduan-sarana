"use client";

import { cn } from "cn";
import {
  DoorOpen,
  LayoutDashboard,
  MapIcon,
  MessageSquareText,
  Nfc,
  Tag,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Kelompok pertama dipakai setiap hari, kelompok kedua untuk data master.
const KELOMPOK = [
  [
    { href: "/admin", teks: "Dasbor", Ikon: LayoutDashboard },
    { href: "/admin/denah", teks: "Denah", Ikon: MapIcon },
    { href: "/admin/aspirasi", teks: "Aspirasi", Ikon: MessageSquareText },
  ],
  [
    { href: "/admin/ruangan", teks: "Ruangan", Ikon: DoorOpen },
    { href: "/admin/kategori", teks: "Kategori", Ikon: Tag },
    { href: "/admin/siswa", teks: "Siswa", Ikon: Users },
    { href: "/admin/panel", teks: "Panel", Ikon: Nfc },
  ],
];

function sedangDibuka(href: string, pathname: string): boolean {
  // Dasbor ada di /admin, jadi harus sama persis supaya tidak ikut aktif di halaman lain.
  return href === "/admin" ? pathname === href : pathname.startsWith(href);
}

type Props = { pathname?: string; dipilih?: () => void };

/** Daftar menu admin. `pathname` kosong berarti belum ada menu yang ditandai aktif. */
export function DaftarMenu({ pathname = "", dipilih }: Props) {
  return (
    <nav aria-label="Menu utama">
      {KELOMPOK.map((menu, urutan) => (
        <ul
          key={menu[0]?.href}
          className={cn("space-y-0.5", urutan > 0 && "mt-2.5 border-t pt-2.5")}
        >
          {menu.map(({ href, teks, Ikon }) => {
            const aktif = sedangDibuka(href, pathname);
            return (
              <li key={href}>
                <Link
                  href={href}
                  onClick={dipilih}
                  aria-current={aktif ? "page" : undefined}
                  className={cn(
                    "flex min-h-11 items-center gap-3 rounded-md px-3 font-medium",
                    aktif ? "bg-lembut font-semibold" : "hover:bg-latar",
                  )}
                >
                  <Ikon
                    aria-hidden="true"
                    className={cn("size-4.75", aktif ? "text-aksi" : "text-redup")}
                  />
                  {teks}
                </Link>
              </li>
            );
          })}
        </ul>
      ))}
    </nav>
  );
}

/** Daftar menu admin dengan penanda halaman yang sedang dibuka. */
export function MenuAdmin({ dipilih }: Pick<Props, "dipilih">) {
  return <DaftarMenu pathname={usePathname()} dipilih={dipilih} />;
}
