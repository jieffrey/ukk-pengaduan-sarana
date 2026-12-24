import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { View } from "react-native";
import { Isian } from "@/components/isian";
import { Kepala } from "@/components/kepala";
import { Layar } from "@/components/layar";
import { KeadaanMuat, PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { ambilLaporanAktif } from "@/features/aspirasi/laporan-aktif";
import { PengingatLaporan } from "@/features/aspirasi/pengingat-laporan";
import { PilihFoto } from "@/features/aspirasi/pilih-foto";
import { PilihKategori } from "@/features/aspirasi/pilih-kategori";
import { useTebakan } from "@/features/aspirasi/use-tebakan";
import { useMuat } from "@/hooks/use-muat";
import { panggil, pesanError } from "@/lib/api";
import { berkasFoto } from "@/lib/foto";
import type { Kategori } from "@/lib/tipe";

async function ambilKategori() {
  const { data } = await panggil<{ data: Kategori[] }>("GET", "/kategori");
  return data;
}

/**
 * Halaman lapor untuk ruangan yang dipilih di denah. Setelah terkirim, siswa dibawa ke progresnya.
 * Kalau pengirimannya gagal, semua isian tetap ada.
 */
export default function Lapor() {
  const { ruangan, nama } = useLocalSearchParams<{ ruangan?: string; nama?: string }>();
  const muat = useMuat(ambilKategori);
  // Ini hanya untuk pengingat. Kalau gagal diambil, siswa tetap bisa melapor tanpa pengingat.
  const laporan = useMuat(useCallback(() => ambilLaporanAktif(Number(ruangan)), [ruangan]));
  const [foto, setFoto] = useState<string | null>(null);
  // Kategori yang ditekan siswa sendiri. Selama masih kosong, yang terpilih adalah tebakan dari foto.
  const [pilihan, setPilihan] = useState<number | null>(null);
  const { tebakan, menunggu } = useTebakan(foto);
  const dipilih = pilihan ?? tebakan?.id_kategori ?? null;
  const kategori = muat.data?.find((k) => k.id_kategori === dipilih);
  const [ket, setKet] = useState("");
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  async function kirimLaporan() {
    if (!kategori || !ket.trim()) {
      setGagal(kategori ? "Ceritakan dulu kerusakannya." : "Pilih dulu apa yang rusak.");
      return;
    }
    setGagal(null);
    setMemproses(true);
    try {
      const isi = new FormData();
      isi.append("id_ruangan", String(ruangan));
      isi.append("id_kategori", String(kategori.id_kategori));
      isi.append("ket", ket);
      if (foto) isi.append("foto", await berkasFoto(foto), "foto.jpg");
      const { data } = await panggil<{ data: { id_aspirasi: number } }>("POST", "/aspirasi", isi);
      // Form ini diganti, supaya tombol kembali membawa siswa ke denah.
      router.replace(`/aspirasi/${data.id_aspirasi}`);
    } catch (error) {
      setGagal(pesanError(error));
      setMemproses(false);
    }
  }

  if (!ruangan) {
    return (
      <Layar>
        <Kepala judul="Lapor" />
        <Text>Pilih dulu ruangannya di denah.</Text>
        <Button onPress={() => router.replace("/denah")} className="self-start">
          <Text>Buka denah</Text>
        </Button>
      </Layar>
    );
  }
  return (
    <Layar
      kaki={
        <>
          <PesanGagal pesan={gagal} />
          <Button disabled={memproses} onPress={kirimLaporan} className="min-h-[52px]">
            <Text className="text-[15px]">{memproses ? "Mengirim..." : "Kirim laporan"}</Text>
          </Button>
        </>
      }
    >
      <Kepala judul={`Lapor, ${nama}`} />
      <PilihFoto foto={foto} ubah={setFoto} />
      <KeadaanMuat muat={muat} />
      {muat.data?.length === 0 && (
        <Text>Kamu belum bisa melapor karena belum ada kategori. Beri tahu petugas sarana.</Text>
      )}
      {muat.data && muat.data.length > 0 && (
        <View>
          <PilihKategori
            daftar={muat.data}
            dipilih={dipilih}
            pilih={setPilihan}
            tebakan={pilihan === null && tebakan ? tebakan.ket_kategori : null}
            mengenaliFoto={pilihan === null && menunggu}
          />
          <View aria-live="polite">
            {laporan.data && kategori && (
              // Kuncinya kategori, jadi pengingat yang sudah ditutup muncul lagi kalau diganti.
              <PengingatLaporan
                key={kategori.id_kategori}
                laporan={laporan.data}
                kategori={kategori}
                namaRuangan={nama ?? "ruangan ini"}
                // Form ini ditutup, dan denahnya masih menampilkan ruangan yang tadi dipilih.
                setelahIkut={() => router.dismissTo("/denah")}
              />
            )}
          </View>
        </View>
      )}
      <Isian
        label="Ceritakan singkat"
        banyakBaris
        value={ket}
        onChangeText={setKet}
        maxLength={500}
        placeholder="Contoh: AC menyala tapi tidak dingin"
      />
    </Layar>
  );
}
