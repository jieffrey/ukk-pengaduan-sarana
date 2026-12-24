import MapPin from "lucide-react-native/icons/map-pin";
import { View } from "react-native";
import type { Status } from "@/lib/tipe";
import { cn } from "@/lib/utils";
import { warna } from "@/lib/warna";
import { Text } from "./ui/text";

const LATAR: Record<Status, string> = {
  Menunggu: "bg-menunggu-muda",
  Proses: "bg-proses-muda",
  Selesai: "bg-selesai-muda",
};

const TULISAN: Record<Status, keyof typeof warna> = {
  Menunggu: "menunggu-teks",
  Proses: "proses-teks",
  Selesai: "selesai-teks",
};

function ukuranHuruf(label: string): string {
  if (/^\d+$/.test(label)) return "text-[19px]";
  return label.length > 4 ? "text-[11px]" : "text-sm";
}

/**
 * Kotak kecil berisi nama singkat ruangan, berwarna sesuai status aspirasinya.
 * Aspirasi lama tanpa ruangan memakai ikon lokasi.
 */
export function PetakRuangan({ label, status }: { label: string | null; status: Status }) {
  const warnaTulisan = warna[TULISAN[status]];
  return (
    <View
      aria-hidden
      className={cn(
        "h-[46px] min-w-[54px] shrink-0 items-center justify-center rounded-lg px-0.5",
        LATAR[status],
      )}
    >
      {label ? (
        <Text className={cn("font-bold", ukuranHuruf(label))} style={{ color: warnaTulisan }}>
          {label}
        </Text>
      ) : (
        <MapPin size={20} color={warnaTulisan} />
      )}
    </View>
  );
}
