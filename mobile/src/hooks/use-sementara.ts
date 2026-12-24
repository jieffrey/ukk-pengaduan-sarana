import { useIsFocused } from "expo-router";
import { useEffect, useState } from "react";

/** State yang isinya kembali null saat layarnya ditinggalkan, misalnya ucapan setelah menilai. */
export function useSementara<T>() {
  const [isi, setIsi] = useState<T | null>(null);
  const dibuka = useIsFocused();
  useEffect(() => (dibuka ? () => setIsi(null) : undefined), [dibuka]);
  return [isi, setIsi] as const;
}
