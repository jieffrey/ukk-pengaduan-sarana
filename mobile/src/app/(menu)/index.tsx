import { router } from "expo-router";
import Bell from "lucide-react-native/icons/bell";
import { Pressable, View } from "react-native";
import { Judul, JudulBagian } from "@/components/judul";
import { Layar } from "@/components/layar";
import { KeadaanMuat } from "@/components/pesan";
import { Text } from "@/components/ui/text";
import { AjakanLapor, KartuBerjalan } from "@/features/aspirasi/kartu-berjalan";
import { BarisSekitar } from "@/features/dukungan/baris-dukungan";
import { Penilaian } from "@/features/umpan-balik/penilaian";
import { useMuat } from "@/hooks/use-muat";
import { panggil } from "@/lib/api";
import { useSesi } from "@/lib/sesi";
import type { AspirasiSekitar, DaftarAspirasi, DaftarKabar, DetailAspirasi } from "@/lib/tipe";
import { warna } from "@/lib/warna";

/** Mengambil semua isi beranda, lalu memilih laporan yang ditampilkan di kartu. */
async function ambilBeranda() {
  const [kabar, saya, sekitar] = await Promise.all([
    panggil<DaftarKabar>("GET", "/kabar"),
    panggil<DaftarAspirasi>("GET", "/aspirasi/saya?per_halaman=100"),
    panggil<{ data: AspirasiSekitar[] }>("GET", "/aspirasi/sekitar?per_halaman=5"),
  ]);
  const terbaru = [...saya.data].sort((a, b) => b.diperbarui_pada.localeCompare(a.diperbarui_pada));
  const berjalan = terbaru.find((aspirasi) => aspirasi.status !== "Selesai");
  const belumDinilai = terbaru.find(
    (aspirasi) => aspirasi.status === "Selesai" && !aspirasi.dinilai_beres_pada,
  );
  // Catatan petugas hanya ada di detail, jadi diambil untuk satu laporan yang tampil di kartu.
  const detail =
    berjalan &&
    (await panggil<{ data: DetailAspirasi }>("GET", `/aspirasi/${berjalan.id_aspirasi}`));
  return {
    kabarBaru: kabar.meta.belum_dibaca,
    pernahLapor: saya.meta.total > 0,
    berjalan: detail?.data ?? null,
    belumDinilai: belumDinilai ?? null,
    sekitar: sekitar.data,
  };
}

function Lonceng({ kabarBaru }: { kabarBaru: number }) {
  return (
    <Pressable
      role="button"
      aria-label={kabarBaru > 0 ? `Kabar, ${kabarBaru} baru` : "Kabar"}
      onPress={() => router.push("/kabar")}
      className="size-[46px] shrink-0 items-center justify-center rounded-full border border-garis active:bg-lembut"
    >
      <Bell size={21} color={warna.teks} />
      {kabarBaru > 0 && (
        <View className="absolute top-2.5 right-[11px] size-[9px] rounded-full bg-menunggu" />
      )}
    </Pressable>
  );
}

/** Beranda siswa: laporan yang berjalan, penilaian, dan laporan siswa lain yang bisa didukung. */
export default function Beranda() {
  const { siswa } = useSesi();
  const muat = useMuat(ambilBeranda);
  const { data, muatUlang } = muat;
  return (
    <Layar segarkan={muat.segarkan}>
      <View className="flex-row items-center justify-between gap-3">
        <View className="shrink">
          <Text className="text-redup">Halo, {siswa?.nama.split(" ")[0]}</Text>
          <Judul>Ada yang rusak?</Judul>
        </View>
        <Lonceng kabarBaru={data?.kabarBaru ?? 0} />
      </View>
      <KeadaanMuat muat={muat} />
      {data && !data.pernahLapor && <AjakanLapor />}
      {data?.berjalan && <KartuBerjalan aspirasi={data.berjalan} />}
      <Penilaian aspirasi={data?.belumDinilai ?? null} muatUlang={muatUlang} />
      {data && data.sekitar.length > 0 && (
        <View className="gap-1">
          <JudulBagian>Ngalamin ini juga?</JudulBagian>
          {data.sekitar.map((aspirasi) => (
            <BarisSekitar key={aspirasi.id_aspirasi} aspirasi={aspirasi} />
          ))}
        </View>
      )}
    </Layar>
  );
}
