import { View } from "react-native";
import type { Muat } from "@/hooks/use-muat";
import { Button } from "./ui/button";
import { Text } from "./ui/text";

/** Pesan gagal. Dibacakan pembaca layar begitu muncul. */
export function PesanGagal({ pesan }: { pesan: string | null }) {
  if (!pesan) return null;
  return (
    <View
      role="alert"
      aria-live="assertive"
      className="rounded-md border border-bahaya bg-permukaan px-3 py-2"
    >
      <Text className="text-bahaya">{pesan}</Text>
    </View>
  );
}

/** Pesan berhasil. Dibacakan pembaca layar tanpa memotong yang sedang dibaca. */
export function PesanBerhasil({ pesan }: { pesan: string }) {
  return (
    <View role="status" aria-live="polite" className="rounded-md bg-selesai-muda px-3 py-2">
      <Text className="text-selesai-teks">{pesan}</Text>
    </View>
  );
}

/** Keadaan pengambilan data: sedang memuat, atau gagal dengan tombol untuk mencoba lagi. */
export function KeadaanMuat({ muat }: { muat: Muat<unknown> }) {
  if (muat.gagal) {
    return (
      <View className="gap-2.5">
        <PesanGagal pesan={muat.gagal} />
        <Button variant="outline" onPress={muat.muatUlang} className="self-start">
          <Text>Coba lagi</Text>
        </Button>
      </View>
    );
  }
  if (muat.data) return null;
  // Tingginya sama dengan satu baris isi, supaya halaman tidak bergeser setelah datanya datang.
  return (
    <Text role="status" className="py-3 text-redup">
      Memuat...
    </Text>
  );
}
