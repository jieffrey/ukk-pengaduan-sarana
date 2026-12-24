import { router } from "expo-router";
import { useCallback, useState } from "react";
import { Pressable, View } from "react-native";
import { Judul } from "@/components/judul";
import { LabelStatus } from "@/components/label-status";
import { Layar } from "@/components/layar";
import { KeadaanMuat } from "@/components/pesan";
import { PetakRuangan } from "@/components/petak-ruangan";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { AjakanLapor } from "@/features/aspirasi/kartu-berjalan";
import { useMuat } from "@/hooks/use-muat";
import { panggil } from "@/lib/api";
import { formatTanggal } from "@/lib/format";
import type { Aspirasi, DaftarAspirasi } from "@/lib/tipe";

const PER_HALAMAN = 20;

/** Mengambil laporan siswa dari halaman pertama sampai `banyakHalaman`, lalu menggabungkannya. */
async function ambilRiwayat(banyakHalaman: number) {
  const nomor = Array.from({ length: banyakHalaman }, (_, urutan) => urutan + 1);
  const daftar = await Promise.all(
    nomor.map((halaman) =>
      panggil<DaftarAspirasi>(
        "GET",
        `/aspirasi/saya?halaman=${halaman}&per_halaman=${PER_HALAMAN}`,
      ),
    ),
  );
  return { laporan: daftar.flatMap(({ data }) => data), total: daftar[0]?.meta.total ?? 0 };
}

function BarisRiwayat({ aspirasi }: { aspirasi: Aspirasi }) {
  return (
    <Pressable
      role="button"
      onPress={() => router.push(`/aspirasi/${aspirasi.id_aspirasi}`)}
      className="flex-row items-center gap-3 border-garis border-b py-2.5 active:bg-latar"
    >
      <PetakRuangan label={aspirasi.label_ruangan} status={aspirasi.status} />
      <View className="min-w-0 flex-1">
        <Text className="font-semibold">
          {aspirasi.ket_kategori}, {aspirasi.nama_ruangan ?? aspirasi.lokasi}
        </Text>
        <Text className="text-[13px] text-redup">{formatTanggal(aspirasi.dibuat_pada)}</Text>
      </View>
      <LabelStatus status={aspirasi.status} />
    </Pressable>
  );
}

/** Semua laporan milik siswa, dari yang terbaru. */
export default function Riwayat() {
  const [banyakHalaman, setBanyakHalaman] = useState(1);
  const muat = useMuat(useCallback(() => ambilRiwayat(banyakHalaman), [banyakHalaman]));
  const { data } = muat;
  return (
    <Layar segarkan={muat.segarkan}>
      <Judul>Riwayat</Judul>
      <KeadaanMuat muat={muat} />
      {data?.total === 0 && <AjakanLapor />}
      <View>
        {data?.laporan.map((aspirasi) => (
          <BarisRiwayat key={aspirasi.id_aspirasi} aspirasi={aspirasi} />
        ))}
      </View>
      {data && data.laporan.length < data.total && (
        <Button variant="outline" onPress={() => setBanyakHalaman((lama) => lama + 1)}>
          <Text>Tampilkan lagi</Text>
        </Button>
      )}
    </Layar>
  );
}
