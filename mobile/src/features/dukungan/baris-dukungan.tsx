import { Pressable, View } from "react-native";
import { PesanGagal } from "@/components/pesan";
import { PetakRuangan } from "@/components/petak-ruangan";
import { Text } from "@/components/ui/text";
import { TULISAN_STATUS } from "@/lib/format";
import type { AspirasiSekitar } from "@/lib/tipe";
import { cn } from "@/lib/utils";
import { useDukungan } from "./use-dukungan";

type PropsTombol = {
  teks: string;
  /** Aspirasi yang dimaksud, hanya dibacakan pembaca layar. */
  untuk: string;
  ikut: boolean;
  tekan: () => void;
};

function TombolDukung({ teks, untuk, ikut, tekan }: PropsTombol) {
  return (
    <Pressable
      role="button"
      aria-label={`${teks}, ${untuk}`}
      onPress={tekan}
      className={cn(
        "min-h-[44px] shrink-0 items-center justify-center rounded-full border px-3.5",
        ikut ? "border-teks bg-teks" : "border-garis-isian bg-permukaan active:bg-lembut",
      )}
    >
      <Text className={cn("font-semibold text-[13px]", ikut && "text-permukaan")}>{teks}</Text>
    </Pressable>
  );
}

/** Satu aspirasi siswa lain di beranda, dengan tombol Saya juga dan jumlahnya. */
export function BarisSekitar({ aspirasi }: { aspirasi: AspirasiSekitar }) {
  const { jumlah, ikut, gagal, tekan } = useDukungan(aspirasi);
  const { ket_kategori: kategori, status } = aspirasi;
  return (
    <View className="gap-2 border-garis border-b py-[9px]">
      <View className="flex-row items-center gap-3">
        <PetakRuangan label={aspirasi.label_ruangan} status={status} />
        <View className="min-w-0 flex-1">
          <Text>
            <Text className="font-semibold">{kategori}</Text>
            <Text className="text-[13px] text-redup">, {TULISAN_STATUS[status].toLowerCase()}</Text>
          </Text>
          <Text numberOfLines={1} className="text-[13px] text-redup">
            {aspirasi.ket}
          </Text>
        </View>
        <TombolDukung
          teks={`${ikut ? "Ikut" : "Saya juga"} ${jumlah}`}
          untuk={`${kategori} di ${aspirasi.nama_ruangan ?? aspirasi.lokasi}`}
          ikut={ikut}
          tekan={tekan}
        />
      </View>
      <PesanGagal pesan={gagal} />
    </View>
  );
}

/** Satu aspirasi siswa lain di lembar bawah denah. Nama ruangannya sudah ada di judul lembar. */
export function BarisRuangan({ aspirasi }: { aspirasi: AspirasiSekitar }) {
  const { jumlah, ikut, gagal, tekan } = useDukungan(aspirasi);
  return (
    <View className="gap-2">
      <View className="flex-row items-center gap-3">
        <View className="min-w-0 flex-1">
          <Text>
            <Text className="font-semibold">{aspirasi.ket_kategori}</Text>, sudah dilaporkan{" "}
            {jumlah + 1} siswa
          </Text>
          <Text numberOfLines={2} className="text-[13px] text-redup">
            {aspirasi.ket}
          </Text>
        </View>
        <TombolDukung
          teks={ikut ? "Sudah ikut" : "Saya juga"}
          untuk={aspirasi.ket_kategori}
          ikut={ikut}
          tekan={tekan}
        />
      </View>
      <PesanGagal pesan={gagal} />
    </View>
  );
}
