import { router, useLocalSearchParams } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Judul } from "@/components/judul";
import { Kepala } from "@/components/kepala";
import { LabelStatus } from "@/components/label-status";
import { JARAK_ATAS, Layar } from "@/components/layar";
import { MenuBawah } from "@/components/menu-bawah";
import { KeadaanMuat } from "@/components/pesan";
import { TombolKembali } from "@/components/tombol-kembali";
import { Text } from "@/components/ui/text";
import { FotoAspirasi } from "@/features/aspirasi/foto-aspirasi";
import { GarisWaktu } from "@/features/aspirasi/garis-waktu";
import { catatanTerakhir, susunLangkah } from "@/features/aspirasi/langkah";
import { Penilaian } from "@/features/umpan-balik/penilaian";
import { useMuat } from "@/hooks/use-muat";
import { panggil } from "@/lib/api";
import type { DetailAspirasi } from "@/lib/tipe";

type Props = { aspirasi: DetailAspirasi; muatUlang: () => void };

function IsiProgres({ aspirasi, muatUlang }: Props) {
  const tepi = useSafeAreaInsets();
  const catatan = catatanTerakhir(aspirasi.histori);
  const belumDinilai = aspirasi.status === "Selesai" && !aspirasi.dinilai_beres_pada;
  return (
    // Margin minus membuat fotonya memenuhi bagian atas layar. Tiap bagian di bawahnya menumpuk
    // sedikit di atas bagian sebelumnya, jadi sudut bulatnya terlihat.
    <View className="-mx-[18px]" style={{ marginTop: -(tepi.top + JARAK_ATAS) }}>
      <View className="bg-tua-terang" style={{ height: tepi.top + (aspirasi.ada_foto ? 250 : 96) }}>
        {aspirasi.ada_foto && (
          <FotoAspirasi
            id={aspirasi.id_aspirasi}
            keterangan={`Foto dari ${aspirasi.lokasi}`}
            className="flex-1"
          />
        )}
        <View className="absolute left-3.5" style={{ top: tepi.top + 18 }}>
          <TombolKembali className="size-[46px] border border-garis bg-permukaan" />
        </View>
      </View>
      {catatan && (
        <View className="-mt-[18px] rounded-t-xl bg-tua px-[18px] pt-3 pb-7">
          <Text numberOfLines={2} className="text-center text-[13px] text-permukaan">
            {catatan}
          </Text>
        </View>
      )}
      <View className="-mt-4 gap-3.5 rounded-t-xl bg-permukaan px-[18px] pt-3">
        <View className="h-1 w-9 self-center rounded-full bg-garis-tombol" />
        <View className="flex-row flex-wrap items-start justify-between gap-2.5">
          <Judul className="min-w-0 shrink text-[22px] leading-7">
            {aspirasi.ket_kategori}, {aspirasi.nama_ruangan ?? aspirasi.lokasi}
          </Judul>
          <LabelStatus status={aspirasi.status} />
        </View>
        <Text className="text-redup">{aspirasi.ket}</Text>
        {aspirasi.jumlah_dukungan > 0 && (
          <Text className="-mt-3 text-redup">
            <Text className="font-semibold">{aspirasi.jumlah_dukungan} siswa lain</Text> mengalami
            hal yang sama.
          </Text>
        )}
        <Penilaian aspirasi={belumDinilai ? aspirasi : null} muatUlang={muatUlang} />
        <GarisWaktu langkah={susunLangkah(aspirasi, "Kamu akan diminta menilai hasilnya")} />
      </View>
    </View>
  );
}

/** Progres satu laporan milik siswa. Input: id dari alamat. */
export default function Progres() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const muat = useMuat(
    useCallback(() => panggil<{ data: DetailAspirasi }>("GET", `/aspirasi/${id}`), [id]),
  );
  return (
    <>
      <StatusBar style={muat.data ? "light" : "dark"} />
      <Layar segarkan={muat.segarkan}>
        {!muat.data && <Kepala judul="Progres laporan" />}
        {muat.data && <IsiProgres aspirasi={muat.data.data} muatUlang={muat.muatUlang} />}
        <KeadaanMuat muat={muat} />
      </Layar>
      <MenuBawah aktif="riwayat" pindah={router.dismissTo} />
    </>
  );
}
