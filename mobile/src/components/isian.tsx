import type { ComponentProps } from "react";
import { View } from "react-native";
import { Input } from "./ui/input";
import { Text } from "./ui/text";

/** Label dan isian teks yang tersusun ke bawah. Label yang sama dibacakan pembaca layar. */
export function Isian({ label, ...sisa }: { label: string } & ComponentProps<typeof Input>) {
  return (
    <View className="gap-1.5">
      <Text className="font-medium">{label}</Text>
      <Input aria-label={label} {...sisa} />
    </View>
  );
}
