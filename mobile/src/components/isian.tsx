import type { ComponentProps } from "react";
import { View } from "react-native";
import { Input } from "./ui/input";
import { Text } from "./ui/text";
import { Textarea } from "./ui/textarea";

type Props = { label: string; banyakBaris?: boolean } & ComponentProps<typeof Input>;

/** Label dan isian teks yang tersusun ke bawah. Label yang sama dibacakan pembaca layar. */
export function Isian({ label, banyakBaris, ...sisa }: Props) {
  const Kotak = banyakBaris ? Textarea : Input;
  return (
    <View className="gap-1.5">
      <Text className="font-semibold">{label}</Text>
      <Kotak aria-label={label} {...sisa} />
    </View>
  );
}
