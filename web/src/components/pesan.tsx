/** Pesan gagal di dalam form. Dibacakan pembaca layar begitu muncul. */
export function PesanGagal({ pesan }: { pesan: string | null }) {
  return (
    <div role="alert">
      {pesan && (
        <p className="rounded-md border border-bahaya bg-permukaan px-3 py-2 text-bahaya">
          {pesan}
        </p>
      )}
    </div>
  );
}

/** Pesan berhasil di dalam form. Dibacakan pembaca layar tanpa memotong yang sedang dibaca. */
export function PesanBerhasil({ pesan }: { pesan: string | null }) {
  return (
    <div role="status">
      {pesan && <p className="rounded-md bg-selesai-muda px-3 py-2 text-selesai-teks">{pesan}</p>}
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
