import { router } from "expo-router";
import { View } from "react-native";
import { Kepala } from "@/components/kepala";
import { Layar } from "@/components/layar";
import { MenuBawah } from "@/components/menu-bawah";
import { KeadaanMuat } from "@/components/pesan";
import { Text } from "@/components/ui/text";
import { BarisKabar } from "@/features/kabar/baris-kabar";
import { useMuat } from "@/hooks/use-muat";
import { panggil } from "@/lib/api";
import type { DaftarKabar } from "@/lib/tipe";

async function ambilKabar() {
  const { data } = await panggil<DaftarKabar>("GET", "/kabar");
  // Ditandai setelah datanya diambil, supaya kabar baru sempat tampil dengan tandanya. Kalau gagal,
  // dicoba lagi saat layar ini dibuka lagi.
  panggil("POST", "/kabar/dibaca").catch(() => {});
  return data;
}

/** Kabar dari petugas untuk laporan milik siswa dan laporan yang didukungnya. */
export default function HalamanKabar() {
  const muat = useMuat(ambilKabar);
  return (
    <>
      <Layar segarkan={muat.segarkan}>
        <Kepala judul="Kabar" />
        <KeadaanMuat muat={muat} />
        {muat.data?.length === 0 && (
          <Text>
            Belum ada kabar. Perubahan dari laporanmu dan yang kamu dukung akan muncul di sini.
          </Text>
        )}
        <View>
          {muat.data?.map((kabar) => (
            <BarisKabar key={kabar.id_histori} kabar={kabar} />
          ))}
        </View>
      </Layar>
      <MenuBawah aktif="index" pindah={router.dismissTo} />
    </>
  );
}
