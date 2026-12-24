import { router } from "expo-router";
import { Pressable, View } from "react-native";
import { PetakRuangan } from "@/components/petak-ruangan";
import { Text } from "@/components/ui/text";
import { formatTanggalJam, TULISAN_STATUS } from "@/lib/format";
import type { Kabar } from "@/lib/tipe";

function tulisKejadian({ status, status_berubah }: Kabar): string {
  if (!status_berubah) return "Ada catatan baru";
  return status === "Selesai" ? "Sudah selesai" : `Sekarang ${TULISAN_STATUS[status]}`;
}

/** Satu kabar. Kabar dari laporan sendiri membuka progresnya, yang didukung hanya bisa dibaca. */
export function BarisKabar({ kabar }: { kabar: Kabar }) {
  const isi = (
    <>
      <PetakRuangan label={kabar.label_ruangan} status={kabar.status} />
      <View className="min-w-0 flex-1 gap-0.5">
        <View className="flex-row items-start justify-between gap-3">
          <Text className="min-w-0 shrink font-semibold">
            {kabar.ket_kategori}, {kabar.nama_ruangan ?? kabar.lokasi}
          </Text>
          {kabar.belum_dibaca && (
            <View
              accessible
              role="img"
              aria-label="Baru"
              className="mt-1.5 size-[9px] shrink-0 rounded-full bg-menunggu"
            />
          )}
        </View>
        <Text>
          {tulisKejadian(kabar)}
          {!kabar.milik_sendiri && <Text className="text-redup">, laporan yang kamu dukung</Text>}
        </Text>
        {kabar.catatan && <Text className="text-redup">{kabar.catatan}</Text>}
        <Text className="text-[13px] text-redup">{formatTanggalJam(kabar.dibuat_pada)}</Text>
      </View>
    </>
  );

  const kelas = "flex-row gap-3 border-garis border-b py-3";
  if (!kabar.milik_sendiri) return <View className={kelas}>{isi}</View>;
  return (
    <Pressable
      role="button"
      onPress={() => router.push(`/aspirasi/${kabar.id_aspirasi}`)}
      className={`${kelas} active:bg-latar`}
    >
      {isi}
    </Pressable>
  );
}
