import { useEffect, useState } from "react";

/**
 * State yang isinya kembali null saat halaman ditinggalkan, misalnya dialog yang sedang terbuka.
 * Next.js menyimpan halaman yang sudah dibuka di memori, jadi tanpa ini dialognya muncul lagi
 * ketika pengguna kembali.
 */
export function useSementara<T>() {
  const [isi, setIsi] = useState<T | null>(null);
  useEffect(() => () => setIsi(null), []);
  return [isi, setIsi] as const;
}
