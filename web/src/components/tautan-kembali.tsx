import { ChevronLeft } from "lucide-react";
import Link from "next/link";

/** Tautan kembali di atas judul. Teksnya nama halaman yang dituju. */
export function TautanKembali({ href, teks }: { href: string; teks: string }) {
  return (
    <Link
      href={href}
      className="-ml-1 inline-flex min-h-11 items-center gap-0.5 rounded-md pr-2 font-medium text-aksi hover:text-aksi-tekan"
    >
      <ChevronLeft aria-hidden="true" className="size-5" />
      {teks}
    </Link>
  );
}
