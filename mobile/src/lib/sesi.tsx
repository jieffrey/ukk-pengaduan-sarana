import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { aturSesiHabis, aturToken, panggil } from "./api";
import { bacaSesi, type Sesi, simpanSesi } from "./simpanan";
import type { Siswa } from "./tipe";

type IsiSesi = {
  /** Siswa yang sedang masuk, atau null. */
  siswa: Siswa | null;
  /** Bernilai false selama sesi yang tersimpan masih dibaca. */
  siap: boolean;
  /** Alasan siswa dikembalikan ke halaman masuk, misalnya sesinya habis. */
  pesan: string | null;
  masuk: (nis: string, password: string) => Promise<void>;
  keluar: () => Promise<void>;
};

const KonteksSesi = createContext<IsiSesi | null>(null);

/** Menyimpan siapa yang sedang masuk, dan membagikannya ke semua halaman. */
export function SesiProvider({ children }: { children: ReactNode }) {
  const [siswa, setSiswa] = useState<Siswa | null>(null);
  const [siap, setSiap] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);

  const pasang = useCallback((sesi: Sesi | null) => {
    aturToken(sesi?.token ?? null);
    setSiswa(sesi?.siswa ?? null);
  }, []);

  const keluar = useCallback(async () => {
    pasang(null);
    await simpanSesi(null);
  }, [pasang]);

  useEffect(() => {
    aturSesiHabis(() => {
      setPesan("Sesimu sudah habis. Masuk lagi untuk melanjutkan.");
      keluar();
    });

    async function lanjutkanSesi() {
      // Kalau sesinya tidak bisa dibaca, siswa cukup masuk lagi.
      const sesi = await bacaSesi().catch(() => null);
      pasang(sesi);
      setSiap(true);
      if (!sesi) return;
      try {
        // Nama atau kelasnya bisa sudah diubah admin. Token yang ditolak diurus aturSesiHabis di atas.
        const { data } = await panggil<{ data: Siswa }>("GET", "/auth/me");
        setSiswa((lama) => (lama?.nis === data.nis ? data : lama));
      } catch {
        // Server tidak terhubung. Data yang tersimpan tetap dipakai.
      }
    }
    lanjutkanSesi();
  }, [pasang, keluar]);

  const masuk = useCallback(
    async (nis: string, password: string) => {
      const { data } = await panggil<{ data: Siswa & { token: string } }>(
        "POST",
        "/auth/login/siswa",
        { nis, password },
      );
      const sesi: Sesi = {
        token: data.token,
        siswa: { nis: data.nis, nama: data.nama, kelas: data.kelas },
      };
      await simpanSesi(sesi);
      setPesan(null);
      pasang(sesi);
    },
    [pasang],
  );

  const isi = useMemo(
    () => ({ siswa, siap, pesan, masuk, keluar }),
    [siswa, siap, pesan, masuk, keluar],
  );
  return <KonteksSesi.Provider value={isi}>{children}</KonteksSesi.Provider>;
}

/** Mengambil siswa yang sedang masuk beserta fungsi masuk dan keluar. */
export function useSesi(): IsiSesi {
  const isi = useContext(KonteksSesi);
  if (!isi) throw new Error("useSesi harus dipakai di dalam SesiProvider");
  return isi;
}
