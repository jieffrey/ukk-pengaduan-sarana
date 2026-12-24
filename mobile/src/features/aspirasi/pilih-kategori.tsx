import type { LucideIcon } from "lucide-react-native";
import AirVent from "lucide-react-native/icons/air-vent";
import Armchair from "lucide-react-native/icons/armchair";
import Lightbulb from "lucide-react-native/icons/lightbulb";
import Projector from "lucide-react-native/icons/projector";
import Wrench from "lucide-react-native/icons/wrench";
import { Pressable, View } from "react-native";
import { JudulBagian } from "@/components/judul";
import { Text } from "@/components/ui/text";
import type { Kategori } from "@/lib/tipe";
import { cn } from "@/lib/utils";
import { warna } from "@/lib/warna";

// Kategori bisa ditambah admin, jadi yang belum punya ikon memakai kunci inggris.
const IKON: Record<string, LucideIcon> = {
  AC: AirVent,
  Lampu: Lightbulb,
  Proyektor: Projector,
  "Meja/Kursi": Armchair,
};

type Props = {
  daftar: Kategori[];
  dipilih: number | null;
  pilih: (id: number) => void;
  /** Nama kategori hasil tebakan dari foto, atau null kalau tidak ada. */
  tebakan: string | null;
  mengenaliFoto: boolean;
};

/** Pilihan kategori berupa kotak bergambar. Judulnya berubah kalau kategorinya ditebak dari foto. */
export function PilihKategori({ daftar, dipilih, pilih, tebakan, mengenaliFoto }: Props) {
  return (
    <View className="gap-2.5">
      {/* aria-live membuat TalkBack menyebut tebakannya begitu muncul. */}
      <View aria-live="polite" className="flex-row flex-wrap items-baseline gap-x-1">
        <JudulBagian className="text-sm">
          {tebakan ? `Dari fotonya, ini ${tebakan}.` : "Apa yang rusak?"}
        </JudulBagian>
        {tebakan && <Text className="text-[13px] text-redup">Salah? Pilih yang benar.</Text>}
        {mengenaliFoto && <Text className="text-[13px] text-redup">Mengenali foto...</Text>}
      </View>
      <View role="radiogroup" aria-label="Apa yang rusak?" className="flex-row flex-wrap gap-1.5">
        {daftar.map(({ id_kategori: id, ket_kategori: nama }) => {
          const Ikon = IKON[nama] ?? Wrench;
          const aktif = id === dipilih;
          // Kata yang panjang tidak muat di seperlima layar, misalnya "Stopkontak".
          const adaKataPanjang = nama.split(/[ /]/).some((kata) => kata.length > 9);
          return (
            <Pressable
              key={id}
              role="radio"
              aria-checked={aktif}
              aria-label={nama}
              onPress={() => pilih(id)}
              className={cn(
                "min-h-[80px] flex-1 items-center justify-center gap-1.5 rounded-lg border-2 py-2",
                adaKataPanjang ? "min-w-[45%]" : "min-w-[60px]",
                aktif ? "border-aksi bg-aksi-muda" : "border-garis bg-permukaan active:bg-lembut",
              )}
            >
              <Ikon size={24} color={aktif ? warna["aksi-tekan"] : warna.teks} />
              {/* \u200B menandai tempat yang boleh dipotong, supaya "Meja/Kursi" pindah baris di "/". */}
              <Text
                className={cn(
                  "text-center font-semibold text-[11px] leading-[14px]",
                  aktif && "text-aksi-tekan",
                )}
              >
                {nama.replaceAll("/", "/\u200B")}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
