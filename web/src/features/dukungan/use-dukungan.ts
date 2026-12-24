import { useEffect, useState } from "react";
import { kirim, pesanError } from "@/lib/api-browser";
import type { AspirasiSekitar } from "@/lib/tipe";

type Hasil = Pick<AspirasiSekitar, "jumlah_dukungan" | "sudah_ikut">;

/**
 * Keadaan dukungan siswa untuk satu aspirasi. Tampilannya langsung berubah saat ditekan, lalu
 * dikembalikan kalau pengirimannya gagal.
 * Input: aspirasi siswa lain. Output: jumlah, sudah ikut atau belum, pesan gagal, dan fungsi tekan.
 */
export function useDukungan(aspirasi: AspirasiSekitar) {
  const { id_aspirasi, jumlah_dukungan, sudah_ikut } = aspirasi;
  const [dukungan, setDukungan] = useState<Hasil>({ jumlah_dukungan, sudah_ikut });
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  // Mengikuti data baru dari server, misalnya setelah aspirasi yang sama didukung di halaman lain.
  useEffect(() => setDukungan({ jumlah_dukungan, sudah_ikut }), [jumlah_dukungan, sudah_ikut]);

  async function tekan() {
    if (memproses) return;
    const ikut = !dukungan.sudah_ikut;
    setGagal(null);
    setMemproses(true);
    setDukungan({
      sudah_ikut: ikut,
      jumlah_dukungan: dukungan.jumlah_dukungan + (ikut ? 1 : -1),
    });
    try {
      setDukungan(await kirim<Hasil>(ikut ? "PUT" : "DELETE", `/aspirasi/${id_aspirasi}/dukungan`));
    } catch (error) {
      setDukungan(dukungan);
      setGagal(pesanError(error));
    } finally {
      setMemproses(false);
    }
  }

  return { jumlah: dukungan.jumlah_dukungan, ikut: dukungan.sudah_ikut, gagal, tekan };
}
