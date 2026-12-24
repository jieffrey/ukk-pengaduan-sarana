import { useEffect, useState } from "react";

/**
 * State untuk dialog yang sedang terbuka. Isinya null kalau tidak ada.
 * Next.js menyimpan halaman yang sudah dibuka di memori, jadi dialognya ditutup saat pindah halaman
 * supaya tidak muncul lagi ketika kembali.
 */
export function useDialog<T>() {
  const [dibuka, setDibuka] = useState<T | null>(null);
  useEffect(() => () => setDibuka(null), []);
  return [dibuka, setDibuka] as const;
}
