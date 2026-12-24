import { router } from "expo-router";
import { View } from "react-native";
import { JudulBagian } from "@/components/judul";
import { LabelStatus } from "@/components/label-status";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import type { DetailAspirasi } from "@/lib/tipe";
import { FotoAspirasi } from "./foto-aspirasi";
import { catatanTerakhir } from "./langkah";

const KELAS_TOMBOL = "mt-auto self-start rounded-full";

/** Kartu biru tua di beranda: laporan siswa yang paling baru diperbarui dan belum selesai. */
export function KartuBerjalan({ aspirasi }: { aspirasi: DetailAspirasi }) {
  const { id_aspirasi: id, lokasi } = aspirasi;
  const catatan = catatanTerakhir(aspirasi.histori);
  return (
    <View className="flex-row gap-3.5 rounded-xl bg-tua p-4">
      {aspirasi.ada_foto && (
        <FotoAspirasi
          id={id}
          keterangan={`Foto dari ${lokasi}`}
          className="h-[132px] w-[92px] rounded-lg bg-tua-terang"
        />
      )}
      <View className="min-w-0 flex-1 gap-3">
        <View className="gap-1">
          <LabelStatus status={aspirasi.status} className="self-start" />
          <JudulBagian className="mt-1 text-lg leading-6 text-permukaan">
            {aspirasi.ket_kategori}, {aspirasi.nama_ruangan ?? lokasi}
          </JudulBagian>
          {catatan && (
            <Text numberOfLines={2} className="text-[13px] leading-[19px] text-tua-redup">
              {catatan}
            </Text>
          )}
        </View>
        <Button onPress={() => router.push(`/aspirasi/${id}`)} className={KELAS_TOMBOL}>
          <Text>Lihat progres</Text>
        </Button>
      </View>
    </View>
  );
}

/** Pengganti kartu biru tua untuk siswa yang belum pernah melapor. */
export function AjakanLapor() {
  return (
    <View className="gap-1 rounded-xl bg-tua p-4">
      <JudulBagian className="text-lg leading-6 text-permukaan">
        Kamu belum pernah melapor
      </JudulBagian>
      <Text className="mb-3 text-[13px] leading-[19px] text-tua-redup">
        Pilih ruangannya di denah, lalu ceritakan apa yang rusak.
      </Text>
      <Button onPress={() => router.navigate("/denah")} className={KELAS_TOMBOL}>
        <Text>Buka denah</Text>
      </Button>
    </View>
  );
}
