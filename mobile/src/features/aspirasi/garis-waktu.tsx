import { View } from "react-native";
import { Text } from "@/components/ui/text";
import { cn } from "@/lib/utils";
import type { Langkah } from "./langkah";

/** Garis waktu aspirasi dari atas ke bawah. Langkah yang belum tercapai digambar kosong. */
export function GarisWaktu({ langkah }: { langkah: Langkah[] }) {
  return (
    <View>
      {langkah.map(({ id, judul, keterangan, tercapai, catatan }, urutan) => {
        const berikutnya = langkah[urutan + 1];
        return (
          <View key={id} className="flex-row gap-3.5">
            <View className="items-center">
              <View
                className={cn(
                  "size-[18px] rounded-full",
                  tercapai ? "bg-aksi" : "border-2 border-garis-isian bg-permukaan",
                )}
              />
              {berikutnya && (
                <View
                  className={cn(
                    "w-0.5 flex-1",
                    berikutnya.tercapai ? "bg-aksi" : "bg-garis-tombol",
                  )}
                />
              )}
            </View>
            <View className={cn("-mt-0.5 min-w-0 flex-1", berikutnya && "pb-4")}>
              <Text className="font-semibold">{judul}</Text>
              <Text className="text-[13px] text-redup">{keterangan}</Text>
              {catatan.map((satu) => (
                <View key={satu.id} className="mt-2 rounded-lg bg-lembut px-3.5 py-2.5">
                  <Text>{satu.teks}</Text>
                  {!keterangan.startsWith(satu.waktu) && (
                    <Text className="mt-1 text-xs text-redup">{satu.waktu}</Text>
                  )}
                </View>
              ))}
            </View>
          </View>
        );
      })}
    </View>
  );
}
