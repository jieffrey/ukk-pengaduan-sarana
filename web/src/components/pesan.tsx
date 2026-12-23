/** Pesan gagal di dalam form. Dibacakan pembaca layar begitu muncul. */
export function PesanGagal({ pesan }: { pesan: string | null }) {
  return (
    <div role="alert">
      {pesan && <p className="rounded-md bg-bahaya-muda px-3 py-2 text-bahaya">{pesan}</p>}
    </div>
  );
}

/** Penanda bahwa isi halaman sedang diambil. */
export function Memuat({ teks = "Memuat..." }: { teks?: string }) {
  return (
    <p role="status" className="py-8 text-redup">
      {teks}
    </p>
  );
}
