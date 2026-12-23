import { TidakDitemukan } from "@/components/tidak-ditemukan";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <TidakDitemukan href="/" tujuan="halaman awal" />
    </main>
  );
}
