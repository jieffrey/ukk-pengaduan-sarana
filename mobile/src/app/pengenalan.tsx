import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AccessibilityInfo,
  BackHandler,
  PanResponder,
  Platform,
  Pressable,
  ScrollView,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { PetaDenah } from "@/features/denah/peta-denah";
import { LANTAI_CONTOH, RUANG_22, RUANGAN_CONTOH } from "@/features/pengenalan/denah-contoh";
import { Lapisan } from "@/features/pengenalan/lapisan";
import { useSesi } from "@/lib/sesi";
import { cn } from "@/lib/utils";
import { warna } from "@/lib/warna";

// Warna bidangnya sama dengan arti warna di denah: kuning menunggu, biru diproses.
// \u00a0 adalah spasi yang tidak bisa patah, supaya nama tombolnya tetap satu baris.
const LANGKAH = [
  {
    judul: "Tunjuk ruangannya.",
    isi: "Tekan ruangan yang rusak di denah. Coba sekarang, ini hanya contoh.",
    bidang: warna.tua,
    alas: warna["tua-terang"],
    tulisan: "text-permukaan",
    garis: "bg-permukaan",
    status: null,
  },
  {
    judul: "Kirim, atau ikut Saya juga.",
    isi: "Kuning artinya menunggu petugas. Kalau sudah ada yang lapor, cukup tekan Saya\u00a0juga.",
    bidang: warna.menunggu,
    alas: warna["menunggu-muda"],
    tulisan: "text-teks",
    garis: "bg-teks",
    status: "Menunggu",
  },
  {
    judul: "Pantau sampai beres.",
    isi: "Biru artinya sedang diproses. Setelah diperbaiki, kamu sendiri yang menilai.",
    bidang: warna.aksi,
    alas: warna["aksi-tekan"],
    tulisan: "text-permukaan",
    garis: "bg-permukaan",
    status: "Proses",
  },
] as const;

const TERAKHIR = LANGKAH.length - 1;

function batasi(langkah: number): number {
  return Math.min(TERAKHIR, Math.max(0, langkah));
}

/** Pengenalan tiga langkah. Muncul sekali sebelum masuk, dan bisa dibuka lagi dari Akun. */
export default function Pengenalan() {
  const { siswa, tutupPengenalan } = useSesi();
  const tepi = useSafeAreaInsets();
  const { width: lebar } = useWindowDimensions();
  const [langkah, setLangkah] = useState(0);
  const [ruangan, setRuangan] = useState<number | null>(null);
  const posisi = useSharedValue(0);
  const { tulisan, garis } = LANGKAH[langkah] ?? LANGKAH[0];

  const pindah = useCallback(
    (ke: number) => {
      posisi.set(withTiming(ke, { duration: 350 }));
      if (ke === langkah) return;
      setLangkah(ke);
      AccessibilityInfo.announceForAccessibility(
        `Langkah ${ke + 1} dari ${LANGKAH.length}. ${LANGKAH[ke]?.judul}`,
      );
    },
    [langkah, posisi],
  );

  function selesai() {
    // Kalau belum masuk, guard di layout utama yang menggantinya dengan halaman masuk.
    if (!siswa) tutupPengenalan();
    else if (router.canGoBack()) router.back();
    else router.replace("/akun");
  }

  useEffect(() => {
    if (Platform.OS !== "android") return;
    // Tombol kembali mundur satu langkah. Di langkah pertama dibiarkan bekerja seperti biasa.
    const langganan = BackHandler.addEventListener("hardwareBackPress", () => {
      if (langkah === 0) return false;
      pindah(langkah - 1);
      return true;
    });
    return () => langganan.remove();
  }, [langkah, pindah]);

  const geseran = useMemo(
    () =>
      PanResponder.create({
        // Sentuhan baru diambil alih kalau jarinya jelas bergerak ke samping, supaya ruangan di
        // denah tetap bisa ditekan.
        onMoveShouldSetPanResponderCapture: (_, { dx, dy }) =>
          Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(dy) * 1.5,
        onPanResponderMove: (_, { dx }) => posisi.set(batasi(langkah - dx / lebar)),
        onPanResponderRelease: (_, { dx, vx }) => {
          const cukup = Math.abs(dx) > lebar / 4 || Math.abs(vx) > 0.5;
          pindah(cukup ? batasi(langkah - Math.sign(dx)) : langkah);
        },
        onPanResponderTerminate: () => pindah(langkah),
      }),
    [langkah, lebar, pindah, posisi],
  );

  const geserTulisan = useAnimatedStyle(() => ({
    transform: [{ translateX: -posisi.get() * lebar }],
  }));

  return (
    <View className="flex-1 select-none overflow-hidden" {...geseran.panHandlers}>
      <StatusBar style={langkah === 1 ? "dark" : "light"} />
      {LANGKAH.map(({ judul, bidang }, nomor) => (
        <Lapisan key={judul} langkah={nomor} posisi={posisi} lebar={lebar} bidang={bidang} />
      ))}
      <ScrollView
        contentContainerClassName="grow"
        contentContainerStyle={{ paddingTop: tepi.top, paddingBottom: tepi.bottom + 18 }}
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <View className="min-h-12 items-end px-2.5">
          {langkah < TERAKHIR && (
            <Pressable
              role="button"
              onPress={selesai}
              className="min-h-12 justify-center px-3 active:opacity-60"
            >
              <Text className={cn("font-semibold text-base", tulisan)}>Lewati</Text>
            </Pressable>
          )}
        </View>
        {/* Denah mengisi sisa tinggi layar. Kalau tulisannya membesar, denahnya yang mengecil. */}
        <View className="min-h-[150px] flex-1">
          {LANGKAH.map(({ judul, bidang, alas, status }, nomor) => {
            const contoh = ruangan ?? (nomor === 0 ? null : RUANG_22);
            return (
              <Lapisan key={judul} langkah={nomor} posisi={posisi} lebar={lebar} bidang={bidang}>
                {/* Sedikit lebih lebar dari layar, jadi yang terpotong hanya sudut alasnya. */}
                <View
                  aria-hidden={nomor !== langkah}
                  className="absolute inset-y-0 left-[-4%] w-[118%]"
                >
                  <PetaDenah
                    penuh
                    ruangan={RUANGAN_CONTOH.map((satu) =>
                      satu.id_ruangan === contoh ? { ...satu, status } : satu,
                    )}
                    lantai={LANTAI_CONTOH}
                    dipilih={contoh}
                    pilih={nomor === 0 ? setRuangan : undefined}
                    alas={alas}
                  />
                </View>
              </Lapisan>
            );
          })}
        </View>
        {/* Ketiga tulisan berjajar, jadi tingginya sama dan denahnya tidak ikut bergeser. */}
        <Animated.View
          style={[{ flexDirection: "row", width: lebar * LANGKAH.length }, geserTulisan]}
        >
          {LANGKAH.map(({ judul, isi, tulisan: warnaTulisan }, nomor) => (
            <View
              key={judul}
              aria-hidden={nomor !== langkah}
              className="gap-2.5 px-[22px] pt-3"
              style={{ width: lebar }}
            >
              <Text
                role="heading"
                aria-level={1}
                aria-label={`Langkah ${nomor + 1} dari ${LANGKAH.length}. ${judul}`}
                // Judulnya sudah besar, jadi membesar paling banyak 1,15 kali supaya katanya tidak patah.
                maxFontSizeMultiplier={1.15}
                className={cn(
                  "font-bold tracking-[-1.2px]",
                  lebar < 400 ? "text-[40px] leading-[42px]" : "text-[46px] leading-[48px]",
                  warnaTulisan,
                )}
              >
                {judul}
              </Text>
              <Text className={cn("max-w-[420px] text-base leading-6", warnaTulisan)}>{isi}</Text>
            </View>
          ))}
        </Animated.View>
        <View className="gap-5 px-[22px] pt-6">
          <View aria-hidden className="flex-row gap-1.5">
            {LANGKAH.map(({ judul }, nomor) => (
              <View
                key={judul}
                className={cn(
                  "h-1 rounded-full",
                  garis,
                  nomor === langkah ? "w-8" : "w-4 opacity-40",
                )}
              />
            ))}
          </View>
          <Button
            onPress={langkah === TERAKHIR ? selesai : () => pindah(langkah + 1)}
            className="min-h-[52px] bg-permukaan active:bg-aksi-muda"
          >
            <Text className="text-aksi text-base">
              {langkah < TERAKHIR ? "Lanjut" : siswa ? "Selesai" : "Masuk"}
            </Text>
          </Button>
        </View>
      </ScrollView>
    </View>
  );
}
