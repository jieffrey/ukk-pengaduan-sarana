import { View } from "react-native";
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
