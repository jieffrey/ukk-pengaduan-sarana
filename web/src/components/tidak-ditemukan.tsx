import Link from "next/link";
import { kelasTombol } from "./tombol";

/** Isi halaman 404. Input: alamat dan nama halaman yang ditawarkan sebagai jalan kembali. */
export function TidakDitemukan({ href, tujuan }: { href: string; tujuan: string }) {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Halaman tidak ditemukan</h1>
      <p>Alamatnya salah, atau datanya tidak ada.</p>
      <Link href={href} className={kelasTombol("utama")}>
        Kembali ke {tujuan}
      </Link>
    </div>
  );
}
