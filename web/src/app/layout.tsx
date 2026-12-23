import type { Metadata } from "next";
import Link from "next/link";
import { plusJakartaSans } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pengaduan Sarana Sekolah",
  description: "Aplikasi pelaporan kerusakan dan masalah sarana sekolah",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body className="min-h-dvh bg-slate-50 font-sans text-slate-900 antialiased">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto max-w-3xl px-4 py-4">
            <Link href="/" className="font-semibold">
              Pengaduan Sarana Sekolah
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
