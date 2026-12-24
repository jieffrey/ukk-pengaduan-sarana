import { useIsFocused } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { pesanError } from "@/lib/api";

export type Muat<T> = {
  /** Data terakhir yang berhasil diambil. */
  data: T | null;
  gagal: string | null;
  muatUlang: () => Promise<void>;
  /** Isian untuk komponen Layar, supaya datanya bisa dimuat ulang dengan menarik ke bawah. */
  segarkan: { refreshing: boolean; onRefresh: () => void };
};

/**
 * Mengambil data satu layar. Datanya diambil lagi tiap kali layar dibuka, dan saat siswa kembali
 * dari aplikasi lain. Data lama tetap tampil selama menunggu.
 * Input: fungsi pengambil data. Fungsinya harus tetap sama antar render, jadi tulis di luar
 * komponen atau pakai useCallback. Output: lihat tipe Muat.
 */
export function useMuat<T>(ambil: () => Promise<T>): Muat<T> {
  const [data, setData] = useState<T | null>(null);
  const [gagal, setGagal] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const terakhir = useRef(0);

  const muatUlang = useCallback(async () => {
    terakhir.current += 1;
    const nomor = terakhir.current;
    setGagal(null);
    try {
      const hasil = await ambil();
      // Jawaban dari permintaan lama bisa datang belakangan, jadi hanya yang terakhir dipakai.
      if (nomor === terakhir.current) setData(hasil);
    } catch (error) {
      if (nomor === terakhir.current) setGagal(pesanError(error));
    }
  }, [ambil]);

  // Bukan useFocusEffect, karena di expo-router 58 tidak jalan di halaman pertama setelah login.
  const dibuka = useIsFocused();
  useEffect(() => {
    if (!dibuka) return;
    muatUlang();
    const pemantau = AppState.addEventListener("change", (keadaan) => {
      if (keadaan === "active") muatUlang();
    });
    return () => pemantau.remove();
  }, [dibuka, muatUlang]);

  async function onRefresh() {
    setRefreshing(true);
    await muatUlang();
    setRefreshing(false);
  }

  return { data, gagal, muatUlang, segarkan: { refreshing, onRefresh } };
}
