import { router } from "expo-router";
import { useState } from "react";
import { View } from "react-native";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { panggil, pesanError } from "@/lib/api";
import { formatTanggal, TULISAN_STATUS } from "@/lib/format";
import type { Kategori } from "@/lib/tipe";
import type { LaporanAktif } from "./laporan-aktif";

// Isinya bisa barang apa saja, jadi dua laporan di kategori ini belum tentu tentang hal yang sama.
const KATEGORI_LAINNYA = "Lainnya";

type Props = {
  laporan: LaporanAktif;
  kategori: Kategori;
  namaRuangan: string;
  setelahIkut: () => void;
};

/**
 * Pengingat di form lapor kalau kategori yang dipilih sudah dilaporkan di ruangan itu. Siswa bisa
 * ikut di laporan yang ada, atau menutup pengingat ini dan tetap mengirim laporan baru.
 */
export function PengingatLaporan({ laporan, kategori, namaRuangan, setelahIkut }: Props) {
  const [ditutup, setDitutup] = useState(false);
  const [memproses, setMemproses] = useState(false);
  const [gagal, setGagal] = useState<string | null>(null);

  const laporanSama = [
    ...laporan.milikSaya.map((a) => ({ ...a, milikSaya: true, sudah_ikut: false })),
    ...laporan.milikSiswaLain.map((a) => ({ ...a, milikSaya: false })),
  ].filter((a) => a.id_kategori === kategori.id_kategori);

  if (ditutup || laporanSama.length === 0 || kategori.ket_kategori === KATEGORI_LAINNYA) {
    return null;
  }

  async function ikut(id: number) {
    setGagal(null);
    setMemproses(true);
    try {
      await panggil("PUT", `/aspirasi/${id}/dukungan`);
      setelahIkut();
    } catch (error) {
      setGagal(pesanError(error));
    } finally {
      setMemproses(false);
    }
  }

  const tombolTutup = (
    <Button variant="outline" onPress={() => setDitutup(true)} className="self-start">
      <Text>Bukan, ini beda</Text>
    </Button>
  );
  const sendirian = laporanSama.length === 1;

  return (
    <View className="mt-3.5 gap-3 rounded-lg border border-garis-tombol bg-lembut px-3.5 py-3">
      <Text className="font-semibold">
        {kategori.ket_kategori} di {namaRuangan} sudah dilaporkan
      </Text>
      {/* Di atas daftarnya, supaya tidak tertutup tombol Kirim laporan. */}
      <PesanGagal pesan={gagal} />
      {laporanSama.map((a) => (
        <View key={a.id_aspirasi} className="gap-1.5">
          <Text numberOfLines={2}>"{a.ket}"</Text>
          <Text className="text-[13px] text-redup">
            {formatTanggal(a.dibuat_pada)}, {TULISAN_STATUS[a.status].toLowerCase()},{" "}
            {a.jumlah_dukungan + 1} siswa
          </Text>
          {a.milikSaya && <Text>Kamu sudah melaporkan ini</Text>}
          {a.sudah_ikut && <Text>Kamu sudah ikut di laporan ini</Text>}
          <View className="flex-row flex-wrap gap-2.5">
            {a.milikSaya && (
              <Button variant="outline" onPress={() => router.push(`/aspirasi/${a.id_aspirasi}`)}>
                <Text>Lihat progres</Text>
              </Button>
            )}
            {!a.milikSaya && !a.sudah_ikut && (
              <Button disabled={memproses} onPress={() => ikut(a.id_aspirasi)}>
                <Text>Saya juga</Text>
              </Button>
            )}
            {sendirian && tombolTutup}
          </View>
        </View>
      ))}
      {!sendirian && tombolTutup}
    </View>
  );
}
