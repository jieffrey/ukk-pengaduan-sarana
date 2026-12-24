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
import { bacaPengenalan, bacaSesi, type Sesi, simpanSesi, tandaiPengenalan } from "./simpanan";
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
  /** Mengambil nama dan kelas terbaru, karena bisa sudah diubah admin. */
  perbarui: () => Promise<void>;
  /** Bernilai true kalau belum masuk dan pengenalan belum pernah dilihat di HP ini. */
  perluPengenalan: boolean;
  /** Menutup pengenalan dan menandainya sudah dilihat. */
  tutupPengenalan: () => void;
};

const KonteksSesi = createContext<IsiSesi | null>(null);

/** Menyimpan siapa yang sedang masuk, dan membagikannya ke semua halaman. */
export function SesiProvider({ children }: { children: ReactNode }) {
  const [siswa, setSiswa] = useState<Siswa | null>(null);
  const [siap, setSiap] = useState(false);
  const [pesan, setPesan] = useState<string | null>(null);
  const [perluPengenalan, setPerluPengenalan] = useState(false);

  const pasang = useCallback((sesi: Sesi | null) => {
    aturToken(sesi?.token ?? null);
    setSiswa(sesi?.siswa ?? null);
  }, []);

  const keluar = useCallback(async () => {
    pasang(null);
    await simpanSesi(null);
  }, [pasang]);

  const perbarui = useCallback(async () => {
    const { data } = await panggil<{ data: Siswa }>("GET", "/auth/me");
    setSiswa((lama) => (lama?.nis === data.nis ? data : lama));
  }, []);

  const tutupPengenalan = useCallback(() => {
    setPerluPengenalan(false);
    // Kalau gagal tersimpan, akibatnya hanya pengenalan muncul lagi lain kali.
    tandaiPengenalan().catch(() => {});
  }, []);

  useEffect(() => {
    aturSesiHabis(() => {
      setPesan("Sesimu sudah habis. Masuk lagi untuk melanjutkan.");
      keluar();
    });

    async function lanjutkanSesi() {
      // Kalau sesinya tidak bisa dibaca, siswa cukup masuk lagi.
      const sesi = await bacaSesi().catch(() => null);
      // Kalau penandanya tidak bisa dibaca, pengenalan dilewati supaya siswa tidak tertahan.
      const sudahDilihat = await bacaPengenalan().catch(() => true);
      pasang(sesi);
      // Siswa yang sudah masuk sebelum pengenalan ini ada tidak perlu melihatnya setelah keluar.
      if (sesi) tutupPengenalan();
      else setPerluPengenalan(!sudahDilihat);
      setSiap(true);
      // Token yang ditolak diurus aturSesiHabis di atas. Kalau servernya mati, data yang tersimpan
      // tetap dipakai.
      if (sesi) await perbarui().catch(() => {});
    }
    lanjutkanSesi();
  }, [pasang, keluar, perbarui, tutupPengenalan]);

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
    () => ({ siswa, siap, pesan, masuk, keluar, perbarui, perluPengenalan, tutupPengenalan }),
    [siswa, siap, pesan, masuk, keluar, perbarui, perluPengenalan, tutupPengenalan],
  );
  return <KonteksSesi.Provider value={isi}>{children}</KonteksSesi.Provider>;
}

/** Mengambil siswa yang sedang masuk beserta fungsi masuk, keluar, dan perbarui. */
export function useSesi(): IsiSesi {
  const isi = useContext(KonteksSesi);
  if (!isi) throw new Error("useSesi harus dipakai di dalam SesiProvider");
  return isi;
}
