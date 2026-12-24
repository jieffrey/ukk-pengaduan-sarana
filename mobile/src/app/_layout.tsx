import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from "@expo-google-fonts/poppins";
import { SplashScreen, Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { useReducedMotion } from "react-native-reanimated";
import { SesiProvider, useSesi } from "@/lib/sesi";
import { warna } from "@/lib/warna";
import "../global.css";

// Layar pembuka ditahan sampai font dan sesi siap, supaya halaman masuk tidak muncul sekejap.
SplashScreen.preventAutoHideAsync();

function Halaman() {
  const { siswa, siap, perluPengenalan } = useSesi();
  const kurangiGerak = useReducedMotion();
  const [hurufSiap] = useFonts({
    Poppins_400Regular,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const siapTampil = siap && hurufSiap;

  useEffect(() => {
    if (siapTampil) SplashScreen.hideAsync();
  }, [siapTampil]);

  if (!siapTampil) return null;
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: warna.permukaan },
        animation: kurangiGerak ? "none" : "fade",
        animationDuration: 200,
      }}
    >
      {/* Halaman yang tidak lolos guard ditutup sendiri, jadi keluar langsung kembali ke login. */}
      <Stack.Protected guard={siswa !== null}>
        <Stack.Screen name="(menu)" />
        <Stack.Screen name="lapor" />
        <Stack.Screen name="aspirasi/[id]" />
        <Stack.Screen name="kabar" />
      </Stack.Protected>
      {/* Tampil sebelum halaman masuk kalau belum pernah dilihat. Setelah masuk, dibuka dari Akun. */}
      <Stack.Protected guard={siswa !== null || perluPengenalan}>
        <Stack.Screen name="pengenalan" />
      </Stack.Protected>
      <Stack.Protected guard={siswa === null && !perluPengenalan}>
        <Stack.Screen name="login" />
      </Stack.Protected>
    </Stack>
  );
}

/** Kerangka aplikasi: font, sesi siswa, dan perpindahan halaman. */
export default function LayoutUtama() {
  return (
    <SesiProvider>
      <StatusBar style="dark" />
      <Halaman />
    </SesiProvider>
  );
}
