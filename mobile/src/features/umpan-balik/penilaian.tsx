import { useState } from "react";
import { View } from "react-native";
import { PesanBerhasil, PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/ui/text";
import { Textarea } from "@/components/ui/textarea";
import { useSementara } from "@/hooks/use-sementara";
import { bentrok, panggil, pesanError } from "@/lib/api";
import type { Aspirasi } from "@/lib/tipe";

const LABEL_ALASAN = "Apa yang masih rusak?";

type PropsForm = {
  aspirasi: Aspirasi;
  selesai: (ucapan: string) => void;
  /** Mengambil ulang data layar supaya status terbarunya tampil. */
  muatUlang: () => void;
};

function FormPenilaian({ aspirasi, selesai, muatUlang }: PropsForm) {
  const [masihRusak, setMasihRusak] = useState(false);
  const [alasan, setAlasan] = useState("");
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  async function nilai(isi: { beres: boolean; alasan?: string }) {
    setGagal(null);
    setMemproses(true);
    try {
      await panggil("POST", `/aspirasi/${aspirasi.id_aspirasi}/penilaian`, isi);
      selesai(
        isi.beres
          ? "Makasih, penilaianmu tersimpan."
          : "Laporanmu dibuka lagi dan kembali menunggu petugas.",
      );
      muatUlang();
    } catch (error) {
      setGagal(pesanError(error));
      // Bentrok berarti laporan ini sudah dinilai, misalnya dari web. Tampilkan kondisi terbaru.
      if (bentrok(error)) muatUlang();
    } finally {
      setMemproses(false);
    }
  }

  function kirimAlasan() {
    if (!alasan.trim()) {
      setGagal("Tulis dulu apa yang masih rusak.");
      return;
    }
    nilai({ beres: false, alasan });
  }

  return (
    <View className="gap-2.5 rounded-xl border border-garis bg-permukaan px-4 py-3.5">
      <Text>
        <Text className="font-semibold">
          Laporan {aspirasi.ket_kategori} di {aspirasi.nama_ruangan ?? aspirasi.lokasi} sudah
          selesai.
        </Text>{" "}
        Beneran beres?
      </Text>
      {masihRusak && (
        <View className="gap-1.5">
          <Text className="font-medium">{LABEL_ALASAN}</Text>
          <Textarea
            aria-label={LABEL_ALASAN}
            value={alasan}
            onChangeText={setAlasan}
            maxLength={500}
            autoFocus
          />
        </View>
      )}
      {masihRusak ? (
        <View className="flex-row gap-2">
          <Button disabled={memproses} onPress={kirimAlasan} className="flex-1">
            <Text>Kirim</Text>
          </Button>
          <Button variant="outline" onPress={() => setMasihRusak(false)} className="flex-1">
            <Text>Batal</Text>
          </Button>
        </View>
      ) : (
        <View className="flex-row gap-2">
          <Button disabled={memproses} onPress={() => nilai({ beres: true })} className="flex-1">
            <Text>Sudah beres</Text>
          </Button>
          <Button
            variant="outline"
            disabled={memproses}
            onPress={() => setMasihRusak(true)}
            className="flex-1"
          >
            <Text>Masih rusak</Text>
          </Button>
        </View>
      )}
      <PesanGagal pesan={gagal} />
    </View>
  );
}

type Props = { aspirasi: Aspirasi | null; muatUlang: () => void };

/**
 * Kartu untuk menilai laporan yang sudah selesai. Input: aspirasinya, atau null kalau tidak ada.
 * Ucapan setelah menilai tetap tampil walaupun kartunya sudah hilang.
 */
export function Penilaian({ aspirasi, muatUlang }: Props) {
  const [ucapan, setUcapan] = useSementara<string>();
  if (!ucapan && !aspirasi) return null;
  return (
    <View className="gap-2.5">
      {ucapan && <PesanBerhasil pesan={ucapan} />}
      {aspirasi && (
        <FormPenilaian
          key={aspirasi.id_aspirasi}
          aspirasi={aspirasi}
          selesai={setUcapan}
          muatUlang={muatUlang}
        />
      )}
    </View>
  );
}
