import type { Metadata } from "next";
import type { ReactNode } from "react";
import { plusJakartaSans } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Pengaduan Sarana Sekolah", template: "%s | Pengaduan Sarana Sekolah" },
  description: "Aplikasi pelaporan kerusakan dan masalah sarana sekolah",
};

/** Kerangka semua halaman: bahasa, font, dan warna dasar. */
export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body className="min-h-dvh bg-latar font-sans text-teks antialiased">{children}</body>
    </html>
  );
}
