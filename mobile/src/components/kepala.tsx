import { View } from "react-native";
import { Judul } from "./judul";
import { TombolKembali } from "./tombol-kembali";

/** Bagian atas halaman yang dibuka dari halaman lain: tombol kembali dan judul. */
export function Kepala({ judul }: { judul: string }) {
  return (
    <View className="-ml-2.5 flex-row items-center gap-1">
      <TombolKembali />
      <Judul className="min-w-0 shrink text-lg leading-6">{judul}</Judul>
    </View>
  );
}
