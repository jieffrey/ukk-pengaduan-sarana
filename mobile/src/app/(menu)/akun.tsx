import { View } from "react-native";
import { Judul } from "@/components/judul";
import { Layar } from "@/components/layar";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useSesi } from "@/lib/sesi";

function inisial(nama: string): string {
  return nama
    .split(/\s+/)
    .slice(0, 2)
    .map((kata) => kata.charAt(0).toUpperCase())
    .join("");
}

/** Akun siswa: nama, kelas, NIS, dan tombol keluar. */
export default function Akun() {
  const { siswa, keluar } = useSesi();
  if (!siswa) return null;
  return (
    <Layar>
      <Judul>Akun</Judul>
      <View className="flex-row items-center gap-3.5 rounded-xl border border-garis p-4">
        <View aria-hidden className="size-[52px] items-center justify-center rounded-full bg-tua">
          <Text className="font-semibold text-lg text-permukaan">{inisial(siswa.nama)}</Text>
        </View>
        <View className="shrink">
          <Text className="font-semibold text-base">{siswa.nama}</Text>
          <Text className="text-redup">
            {siswa.kelas}, NIS {siswa.nis}
          </Text>
        </View>
      </View>
      <Button variant="destructive" onPress={keluar} className="-ml-[18px] self-start">
        <Text>Keluar</Text>
      </Button>
    </Layar>
  );
}
