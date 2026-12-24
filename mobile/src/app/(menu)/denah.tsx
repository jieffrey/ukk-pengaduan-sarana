import { useState } from "react";
import { View } from "react-native";
import { Judul } from "@/components/judul";
import { Layar } from "@/components/layar";
import { KeadaanMuat } from "@/components/pesan";
import { Segmen } from "@/components/segmen";
import { Text } from "@/components/ui/text";
import { LembarRuangan } from "@/features/denah/lembar-ruangan";
import { PetaDenah } from "@/features/denah/peta-denah";
import { type Pilihan, pilihDenah } from "@/features/denah/pilihan";
import { useMuat } from "@/hooks/use-muat";
import { panggil } from "@/lib/api";
import type { Gedung } from "@/lib/tipe";

async function ambilDenah() {
  const { data } = await panggil<{ data: Gedung[] }>("GET", "/ruangan/denah");
  return data;
}

/** Denah untuk siswa: memilih ruangan, mendukung laporan yang sudah ada, atau melapor. */
export default function Denah() {
  const muat = useMuat(ambilDenah);
  const [pilihan, setPilihan] = useState<Pilihan>({});
  const tampil = muat.data && pilihDenah(muat.data, pilihan);

  if (!tampil?.ruangan) {
    return (
      <Layar segarkan={muat.segarkan}>
        <Judul>Ruang mana?</Judul>
        <KeadaanMuat muat={muat} />
        {muat.data && (
          <Text>Denahnya belum diisi, jadi kamu belum bisa melapor. Beri tahu petugas sarana.</Text>
        )}
      </Layar>
    );
  }

  const { gedung, daftarLantai, lantai, ruangan } = tampil;
  return (
    <Layar segarkan={muat.segarkan}>
      <View className="flex-row flex-wrap items-center justify-between gap-2.5">
        <Judul>Ruang mana?</Judul>
        <Segmen
          label="Gedung"
          daftar={(muat.data ?? []).map((g) => ({
            nilai: g.id_gedung,
            teks: g.nama.replace("Gedung", "Gd."),
          }))}
          dipilih={gedung.id_gedung}
          pilih={(id) => setPilihan({ gedung: id })}
        />
      </View>
      <Segmen
        label="Lantai"
        daftar={daftarLantai.map((nomor) => ({ nilai: nomor, teks: `Lt. ${nomor}` }))}
        dipilih={lantai}
        pilih={(nomor) => setPilihan({ gedung: gedung.id_gedung, lantai: nomor })}
      />
      <KeadaanMuat muat={muat} />
      <View className="-mx-3 grow justify-center">
        <PetaDenah
          ruangan={gedung.ruangan}
          lantai={lantai}
          dipilih={ruangan.id_ruangan}
          pilih={(id) => setPilihan({ gedung: gedung.id_gedung, lantai, ruangan: id })}
        />
      </View>
      <LembarRuangan ruangan={ruangan} />
    </Layar>
  );
}
