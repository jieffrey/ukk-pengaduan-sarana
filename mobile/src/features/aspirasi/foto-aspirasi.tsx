import { Image } from "expo-image";
import { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { sumberFoto } from "@/lib/api";
import { cn } from "@/lib/utils";

type Props = { id: number; keterangan: string; className: string };

/** Foto satu aspirasi. Ukurannya diatur lewat className. */
export function FotoAspirasi({ id, keterangan, className }: Props) {
  // Objeknya harus tetap sama, karena objek baru membuat fotonya diunduh ulang.
  const sumber = useMemo(() => sumberFoto(id), [id]);
  return (
    <View className={cn("overflow-hidden", className)}>
      <Image
        source={sumber}
        accessible
        accessibilityLabel={keterangan}
        // Tidak disimpan ke penyimpanan HP, supaya foto laporan tidak tertinggal setelah keluar.
        cachePolicy="memory"
        contentFit="cover"
        style={StyleSheet.absoluteFill}
      />
    </View>
  );
}
