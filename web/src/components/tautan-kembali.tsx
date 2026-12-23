import Link from "next/link";

/** Tautan kembali di atas judul halaman detail. */
export function TautanKembali({ href, teks }: { href: string; teks: string }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center font-semibold text-utama underline underline-offset-4"
    >
      {teks}
    </Link>
  );
}
