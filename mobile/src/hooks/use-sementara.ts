import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

/** State yang isinya kembali null saat layarnya ditinggalkan, misalnya ucapan setelah menilai. */
export function useSementara<T>() {
  const [isi, setIsi] = useState<T | null>(null);
  useFocusEffect(useCallback(() => () => setIsi(null), []));
  return [isi, setIsi] as const;
}
