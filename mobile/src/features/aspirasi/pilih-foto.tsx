import { Image } from "expo-image";
import Camera from "lucide-react-native/icons/camera";
import Images from "lucide-react-native/icons/images";
import X from "lucide-react-native/icons/x";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { ambilFoto } from "@/lib/foto";
import { warna } from "@/lib/warna";

type Props = { foto: string | null; ubah: (foto: string | null) => void };

/** Isian foto dari kamera atau galeri, dengan pratinjau. `foto` berisi alamat foto di HP. */
export function PilihFoto({ foto, ubah }: Props) {
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  async function pilih(asal: "kamera" | "galeri") {
    setGagal(null);
    setMemproses(true);
    try {
      const baru = await ambilFoto(asal);
      if (baru) ubah(baru);
    } catch (error) {
      setGagal((error as Error).message);
    } finally {
      setMemproses(false);
    }
  }

  return (
    <View className="gap-2">
      <View className="h-[270px] items-center justify-center gap-3 overflow-hidden rounded-xl bg-lembut px-6">
        {foto ? (
          <>
            <Image
              source={foto}
              accessible
              accessibilityLabel="Foto yang dipilih"
              contentFit="cover"
              style={StyleSheet.absoluteFill}
            />
            <Pressable
              role="button"
              aria-label="Hapus foto"
              onPress={() => ubah(null)}
              className="absolute top-3 right-3 size-11 items-center justify-center rounded-full border border-garis bg-permukaan active:bg-lembut"
            >
              <X size={20} color={warna.teks} />
            </Pressable>
          </>
        ) : (
          <>
            <View className="items-center">
              <Text className="font-semibold">Foto kerusakan</Text>
              <Text className="text-[13px] text-redup">
                {memproses ? "Menyiapkan foto..." : "Boleh dikosongkan"}
              </Text>
            </View>
            <View className="flex-row gap-2">
              <Button variant="outline" disabled={memproses} onPress={() => pilih("kamera")}>
                <Camera size={18} color={warna.teks} />
                <Text>Kamera</Text>
              </Button>
              <Button variant="outline" disabled={memproses} onPress={() => pilih("galeri")}>
                <Images size={18} color={warna.teks} />
                <Text>Galeri</Text>
              </Button>
            </View>
          </>
        )}
      </View>
      <PesanGagal pesan={gagal} />
    </View>
  );
}
