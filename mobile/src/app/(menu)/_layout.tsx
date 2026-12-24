import { Tabs } from "expo-router";
import { MenuBawah } from "@/components/menu-bawah";
import { warna } from "@/lib/warna";

/** Empat halaman utama dengan menu pil di bawah. */
export default function LayoutMenu() {
  return (
    <Tabs
      screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: warna.permukaan } }}
      tabBar={({ state }) => <MenuBawah aktif={state.routes[state.index]?.name ?? "index"} />}
    >
      <Tabs.Screen name="index" options={{ title: "Beranda" }} />
      <Tabs.Screen name="denah" options={{ title: "Denah" }} />
      <Tabs.Screen name="riwayat" options={{ title: "Riwayat" }} />
      <Tabs.Screen name="akun" options={{ title: "Akun" }} />
    </Tabs>
  );
}
