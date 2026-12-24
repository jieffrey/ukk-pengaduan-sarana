import { Pressable, ScrollView } from "react-native";
import { cn } from "@/lib/utils";
import { bayangan } from "@/lib/warna";
import { Text } from "./ui/text";

type Props = {
  /** Nama kelompok, hanya dibacakan pembaca layar. */
  label: string;
  daftar: { nilai: number; teks: string }[];
  dipilih: number;
  pilih: (nilai: number) => void;
};

/** Deretan pilihan yang hanya bisa aktif satu. Kalau tidak muat, bisa digeser ke samping. */
export function Segmen({ label, daftar, dipilih, pilih }: Props) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      role="radiogroup"
      aria-label={label}
      className="max-w-full grow-0 rounded-[10px] bg-lembut"
      contentContainerClassName="grow p-[3px]"
    >
      {daftar.map(({ nilai, teks }) => {
        const aktif = nilai === dipilih;
        return (
          <Pressable
            key={nilai}
            role="radio"
            aria-checked={aktif}
            onPress={() => pilih(nilai)}
            className={cn(
              "min-h-[44px] grow items-center justify-center rounded-[7px] px-4",
              aktif && "bg-permukaan",
            )}
            style={aktif && { boxShadow: bayangan.segmen }}
          >
            <Text className={aktif ? "font-semibold" : "font-medium"}>{teks}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}
