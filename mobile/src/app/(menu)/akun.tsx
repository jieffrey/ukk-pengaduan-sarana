import { router } from "expo-router";
import ChevronRight from "lucide-react-native/icons/chevron-right";
import { Pressable, View } from "react-native";
import { Judul } from "@/components/judul";
import { Layar } from "@/components/layar";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { useMuat } from "@/hooks/use-muat";
import { inisial } from "@/lib/format";
import { useSesi } from "@/lib/sesi";
import { warna } from "@/lib/warna";

/** Akun siswa: nama, kelas, NIS, pengenalan aplikasi, dan tombol keluar. */
export default function Akun() {
  const { siswa, keluar, perbarui } = useSesi();
  const { gagal, segarkan } = useMuat(perbarui);
  if (!siswa) return null;
  return (
    <Layar segarkan={segarkan}>
      <Judul>Akun</Judul>
      <PesanGagal pesan={gagal} />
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
      <Pressable
        role="button"
        onPress={() => router.push("/pengenalan")}
        className="min-h-[52px] flex-row items-center justify-between gap-3 rounded-xl border border-garis px-4 active:bg-lembut"
      >
        <Text className="font-medium text-base">Lihat pengenalan</Text>
        <ChevronRight size={20} color={warna.redup} />
      </Pressable>
      <Button variant="destructive" onPress={keluar} className="-ml-[18px] self-start">
        <Text>Keluar</Text>
      </Button>
    </Layar>
  );
}
