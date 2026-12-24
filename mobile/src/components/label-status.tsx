import { View } from "react-native";
import { TULISAN_STATUS } from "@/lib/format";
import type { Status } from "@/lib/tipe";
import { cn } from "@/lib/utils";
import { Text } from "./ui/text";

const LATAR: Record<Status, string> = {
  Menunggu: "bg-menunggu-muda",
  Proses: "bg-proses-muda",
  Selesai: "bg-selesai-muda",
};

const TULISAN: Record<Status, string> = {
  Menunggu: "text-menunggu-teks",
  Proses: "text-proses-teks",
  Selesai: "text-selesai-teks",
};

type Props = { status: Status; className?: string };

/** Label status berbentuk pil. Statusnya selalu tertulis, jadi tidak bergantung pada warna. */
export function LabelStatus({ status, className }: Props) {
  return (
    <View className={cn("shrink-0 rounded-full px-3 py-1", LATAR[status], className)}>
      <Text className={cn("font-semibold text-[13px] leading-5", TULISAN[status])}>
        {TULISAN_STATUS[status]}
      </Text>
    </View>
  );
}
