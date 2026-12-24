import { router } from "expo-router";
// Ikon diimpor satu per satu. Dari "lucide-react-native" langsung, semua ikon ikut masuk aplikasi.
import Clock from "lucide-react-native/icons/clock";
import House from "lucide-react-native/icons/house";
import MapIcon from "lucide-react-native/icons/map";
import UserRound from "lucide-react-native/icons/user-round";
import { Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { cn } from "@/lib/utils";
import { bayangan, warna } from "@/lib/warna";

const MENU = [
  { halaman: "index", alamat: "/", teks: "Beranda", Ikon: House },
  { halaman: "denah", alamat: "/denah", teks: "Denah", Ikon: MapIcon },
  { halaman: "riwayat", alamat: "/riwayat", teks: "Riwayat", Ikon: Clock },
  { halaman: "akun", alamat: "/akun", teks: "Akun", Ikon: UserRound },
] as const;

type Props = {
  /** Nama halaman yang sedang dibuka. */
  aktif: string;
  /**
   * Cara berpindah. Halaman yang menumpuk di atas menu, misalnya progres, mengisi router.dismissTo
   * supaya halamannya ikut ditutup.
   */
  pindah?: typeof router.dismissTo;
};

/** Menu berbentuk pil yang melayang di bawah. */
export function MenuBawah({ aktif, pindah = router.navigate }: Props) {
  const tepi = useSafeAreaInsets();
  return (
    <View
      // box-none membuat bagian kosong di kiri dan kanan pil tetap bisa ditekan.
      pointerEvents="box-none"
      className="absolute inset-x-0 items-center"
      style={{ bottom: Math.max(20, tepi.bottom + 8) }}
    >
      <View
        role="tablist"
        className="flex-row gap-2 rounded-full border border-garis bg-permukaan p-1.5"
        style={{ boxShadow: bayangan.pil }}
      >
        {MENU.map(({ halaman, alamat, teks, Ikon }) => {
          const dipilih = halaman === aktif;
          return (
            <Pressable
              key={halaman}
              role="tab"
              aria-label={teks}
              aria-selected={dipilih}
              onPress={() => pindah(alamat)}
              className={cn(
                "size-12 items-center justify-center rounded-full",
                dipilih ? "bg-teks" : "active:bg-lembut",
              )}
            >
              <Ikon size={21} color={dipilih ? warna.permukaan : warna.teks} />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
