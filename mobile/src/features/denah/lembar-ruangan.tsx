import { router } from "expo-router";
import { useCallback } from "react";
import { View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";
import { JudulBagian } from "@/components/judul";
import { LabelStatus } from "@/components/label-status";
import { KeadaanMuat } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { BarisRuangan } from "@/features/dukungan/baris-dukungan";
import { useMuat } from "@/hooks/use-muat";
import { panggil } from "@/lib/api";
import type { Aspirasi, AspirasiSekitar, DaftarAspirasi, RuanganDenah } from "@/lib/tipe";
import { bayangan } from "@/lib/warna";

async function ambilLaporanAktif(idRuangan: number) {
  const [saya, sekitar] = await Promise.all([
    panggil<DaftarAspirasi>("GET", "/aspirasi/saya?per_halaman=100"),
    panggil<{ data: AspirasiSekitar[] }>(
      "GET",
      `/aspirasi/sekitar?id_ruangan=${idRuangan}&per_halaman=100`,
    ),
  ]);
  return {
    milikSaya: saya.data.filter((a) => a.id_ruangan === idRuangan && a.status !== "Selesai"),
    milikSiswaLain: sekitar.data,
  };
}

function BarisSaya({ aspirasi }: { aspirasi: Aspirasi }) {
  return (
    <View className="flex-row items-center gap-3">
      <View className="min-w-0 flex-1">
        <Text>
          <Text className="font-semibold">{aspirasi.ket_kategori}</Text>, laporanmu
        </Text>
        <Text numberOfLines={2} className="text-[13px] text-redup">
          {aspirasi.ket}
        </Text>
      </View>
      <Button
        variant="outline"
        onPress={() => router.push(`/aspirasi/${aspirasi.id_aspirasi}`)}
        className="rounded-full border-garis-isian px-3.5"
      >
        <Text className="text-[13px]">Lihat progres</Text>
      </Button>
    </View>
  );
}

/** Laporan aktif di satu ruangan, milik sendiri lalu milik siswa lain. */
function LaporanRuangan({ ruangan }: { ruangan: RuanganDenah }) {
  // Objek ruangan berganti tiap denah dimuat ulang, jadi laporannya ikut diambil lagi.
  const muat = useMuat(useCallback(() => ambilLaporanAktif(ruangan.id_ruangan), [ruangan]));
  return (
    <View className="gap-3.5">
      <KeadaanMuat muat={muat} />
      {muat.data?.milikSaya.map((aspirasi) => (
        <BarisSaya key={aspirasi.id_aspirasi} aspirasi={aspirasi} />
      ))}
      {muat.data?.milikSiswaLain.map((aspirasi) => (
        <BarisRuangan key={aspirasi.id_aspirasi} aspirasi={aspirasi} />
      ))}
    </View>
  );
}

/** Lembar bawah di denah: laporan aktif di ruangan yang dipilih, dan tombol lapor. */
export function LembarRuangan({ ruangan }: { ruangan: RuanganDenah }) {
  const { id_ruangan, nama, status } = ruangan;
  return (
    <Animated.View key={id_ruangan} entering={FadeInDown.duration(200)}>
      {/* Margin minus membuat lembarnya selebar layar dan sampai ke bawah menu. */}
      <View
        className="-mx-[18px] -mb-[104px] gap-3.5 rounded-t-xl border-garis border-t bg-permukaan px-[18px] pt-2.5 pb-[104px]"
        style={{ boxShadow: bayangan.lembar }}
      >
        <View className="h-1 w-9 self-center rounded-full bg-garis-tombol" />
        <View>
          <View className="flex-row flex-wrap items-center justify-between gap-2">
            <JudulBagian className="min-w-0 shrink text-lg leading-6">{nama}</JudulBagian>
            {status && <LabelStatus status={status} />}
          </View>
          {!status && <Text className="text-redup">Belum ada laporan</Text>}
        </View>
        {status && <LaporanRuangan ruangan={ruangan} />}
        <Button
          onPress={() =>
            router.push({ pathname: "/lapor", params: { ruangan: id_ruangan, nama: nama ?? "" } })
          }
          className="min-h-[52px]"
        >
          <Text className="text-[15px]">{status ? "Lapor kerusakan lain" : "Lapor kerusakan"}</Text>
        </Button>
      </View>
    </Animated.View>
  );
}
