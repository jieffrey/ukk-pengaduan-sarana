import { Platform, View } from "react-native";
import { G, type GProps, Polygon, Svg, Text as TeksSvg } from "react-native-svg";
import { TULISAN_STATUS } from "@/lib/format";
import type { RuanganDenah } from "@/lib/tipe";
import { warna } from "@/lib/warna";
import { type Bidang, gambarDenah, type Muka } from "./denah";

const LEBAR = 378;
const TINGGI = 300;

const WARNA: Record<"aman" | "Menunggu" | "Proses", Record<Muka, string>> = {
  aman: { atas: warna.permukaan, depan: warna["aman-depan"], samping: warna["aman-samping"] },
  Menunggu: {
    atas: warna.menunggu,
    depan: warna["menunggu-depan"],
    samping: warna["menunggu-samping"],
  },
  Proses: { atas: warna.proses, depan: warna["proses-depan"], samping: warna["proses-samping"] },
};

function warnaBidang(muka: Muka, ruangan: RuanganDenah | null): string {
  if (ruangan?.status) return WARNA[ruangan.status][muka];
  // Atap sisi yang tidak sampai ke lantai ini.
  if (!ruangan) return muka === "atas" ? warna.lembut : WARNA.aman[muka];
  if (ruangan.datar) return ruangan.sisi === "tengah" ? warna.lapangan : warna["aman-depan"];
  return WARNA.aman[muka];
}

// Satu balok terdiri dari beberapa bidang yang berurutan. Digabung supaya ditekan sebagai satu.
function gabungPerRuangan(bidang: Bidang[]): Bidang[][] {
  const hasil: Bidang[][] = [];
  for (const satu of bidang) {
    const sebelumnya = hasil.at(-1);
    if (satu.ruangan && sebelumnya?.[0]?.ruangan === satu.ruangan) sebelumnya.push(satu);
    else hasil.push([satu]);
  }
  return hasil;
}

/**
 * Isian supaya satu bentuk di dalam gambar bisa ditekan dan dibaca pembaca layar.
 * Versi web dari react-native-svg, yang dipakai untuk mencoba di laptop, butuh isian yang berbeda.
 */
function tombolBentuk(label: string, tekan: () => void): GProps {
  if (Platform.OS !== "web") return { accessible: true, accessibilityLabel: label, onPress: tekan };
  // Role "button" diubah react-native-web jadi tag <button>, yang tidak bisa ada di dalam SVG.
  // onPress harus null, karena kalau kosong react-native-svg ikut menghapus onClick.
  return { role: "img", "aria-label": label, onClick: tekan, onPress: null } as unknown as GProps;
}

type Props = {
  /** Semua ruangan di satu gedung. */
  ruangan: RuanganDenah[];
  lantai: number;
  /** Ruangan yang terangkat, atau null. */
  dipilih: number | null;
  /** Kalau kosong, denahnya hanya gambar dan tidak bisa ditekan. */
  pilih?: (idRuangan: number) => void;
  /** Warna alas gedung. */
  alas?: string;
  /** Mengisi tempat yang tersedia, dan mengecil kalau tempatnya pendek. */
  penuh?: boolean;
};

/** Denah miring satu lantai. Seluruh bentuk ruangan bisa ditekan, bukan cuma tulisannya. */
export function PetaDenah({
  ruangan,
  lantai,
  dipilih,
  pilih,
  alas = warna.lembut,
  penuh = false,
}: Props) {
  const denah = gambarDenah(ruangan, lantai, dipilih, LEBAR, TINGGI);
  const cari = (id: number | undefined) => ruangan.find((r) => r.id_ruangan === id) ?? null;

  return (
    <View className="w-full" style={penuh ? { flex: 1 } : { aspectRatio: LEBAR / TINGGI }}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${LEBAR} ${TINGGI}`}>
        <Polygon points={denah.alas} fill={alas} />
        {gabungPerRuangan(denah.bidang).map((balok) => {
          const isi = cari(balok[0]?.ruangan?.id_ruangan);
          const aktif = isi?.id_ruangan === dipilih;
          const gambar = balok.map(({ titik, muka }) => (
            <Polygon
              key={titik}
              points={titik}
              fill={warnaBidang(muka, isi)}
              stroke={aktif ? warna.tua : warna["denah-garis"]}
              strokeWidth={aktif ? 2.5 : 1}
              strokeLinejoin="round"
            />
          ));
          if (!isi) return <G key={balok[0]?.titik}>{gambar}</G>;

          const keadaan = isi.status ? TULISAN_STATUS[isi.status].toLowerCase() : "aman";
          const nama = `${isi.nama}, ${keadaan}${aktif ? ", dipilih" : ""}`;
          const letak = denah.label.find((satu) => satu.ruangan.id_ruangan === isi.id_ruangan);
          const ukuran = /^\d+$/.test(isi.label ?? "") ? 15 : 12;
          return (
            <G key={isi.id_ruangan} {...(pilih && tombolBentuk(nama, () => pilih(isi.id_ruangan)))}>
              {gambar}
              {letak && (
                <TeksSvg
                  x={letak.x}
                  // y adalah garis dasar huruf, jadi digeser supaya tulisannya pas di tengah.
                  y={letak.y + ukuran * 0.35}
                  textAnchor="middle"
                  fontFamily="Poppins_700Bold"
                  fontSize={ukuran}
                  fill={isi.status === "Proses" ? warna.permukaan : warna.teks}
                >
                  {isi.label}
                </TeksSvg>
              )}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}
