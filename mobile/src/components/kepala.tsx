import { View } from "react-native";
import { Judul } from "./judul";
import { TombolKembali } from "./tombol-kembali";

/** Bagian atas halaman yang dibuka dari halaman lain: tombol kembali dan judul. */
export function Kepala({ judul }: { judul: string }) {
  return (
    <View className="flex-row items-center gap-3">
      <TombolKembali />
      <Judul className="shrink text-lg leading-6">{judul}</Judul>
    </View>
  );
}
