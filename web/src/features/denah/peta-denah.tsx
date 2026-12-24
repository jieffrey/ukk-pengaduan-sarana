import { cn } from "cn";
import Link from "next/link";
import { TULISAN_STATUS } from "@/lib/format";
import type { RuanganDenah } from "@/lib/tipe";
import { type Bidang, gambarDenah, type Muka } from "./denah";

const WARNA: Record<"aman" | "Menunggu" | "Proses", Record<Muka, string>> = {
  aman: { atas: "fill-permukaan", depan: "fill-aman-depan", samping: "fill-aman-samping" },
  Menunggu: {
    atas: "fill-menunggu",
    depan: "fill-menunggu-depan",
    samping: "fill-menunggu-samping",
  },
  Proses: { atas: "fill-proses", depan: "fill-proses-depan", samping: "fill-proses-samping" },
};

/** Warna satu bidang. Input: muka balok dan ruangannya, atau null untuk atap. Output: kelas warna. */
export function warnaBidang(
  muka: Muka,
  ruangan: Pick<RuanganDenah, "status" | "datar" | "sisi"> | null,
): string {
  if (ruangan?.status) return WARNA[ruangan.status][muka];
  // Atap sisi yang tidak sampai ke lantai ini.
  if (!ruangan) return muka === "atas" ? "fill-lembut" : WARNA.aman[muka];
  if (ruangan.datar) return ruangan.sisi === "tengah" ? "fill-lapangan" : "fill-aman-depan";
  return WARNA.aman[muka];
}

/** Mengumpulkan bidang yang berurutan dari ruangan yang sama, supaya satu balok jadi satu tautan. */
export function gabungPerRuangan(bidang: Bidang[]): Bidang[][] {
  const hasil: Bidang[][] = [];
  for (const satu of bidang) {
    const sebelumnya = hasil.at(-1);
    if (satu.ruangan && sebelumnya?.[0]?.ruangan === satu.ruangan) sebelumnya.push(satu);
    else hasil.push([satu]);
  }
  return hasil;
}

type Props = {
  /** Semua ruangan di satu gedung. */
  ruangan: RuanganDenah[];
  lantai: number;
  dipilih: number | null;
  /** Ukuran gambar. Tulisannya ikut mengecil kalau gambar ditampilkan lebih kecil dari ini. */
  ukuran: { lebar: number; tinggi: number; angka: number; teks: number };
  /** Membuat alamat untuk memilih sebuah ruangan. */
  buatHref: (idRuangan: number) => string;
  className?: string;
};

/** Denah miring satu lantai. Tiap ruangan adalah tautan, jadi bisa dipilih lewat keyboard. */
export function PetaDenah({ ruangan, lantai, dipilih, ukuran, buatHref, className }: Props) {
  const { alas, bidang, label } = gambarDenah(
    ruangan,
    lantai,
    dipilih,
    ukuran.lebar,
    ukuran.tinggi,
  );
  const cari = (id: number | undefined) => ruangan.find((r) => r.id_ruangan === id) ?? null;

  return (
    <svg
      viewBox={`0 0 ${ukuran.lebar} ${ukuran.tinggi}`}
      className={cn("block w-full stroke-denah-garis stroke-1 [stroke-linejoin:round]", className)}
    >
      <title>{`Denah lantai ${lantai}`}</title>
      <polygon points={alas} className="fill-lembut stroke-none" />
      {gabungPerRuangan(bidang).map((balok) => {
        const isi = cari(balok[0]?.ruangan?.id_ruangan);
        const gambar = balok.map(({ titik, muka }) => (
          <polygon key={titik} points={titik} className={warnaBidang(muka, isi)} />
        ));
        if (!isi) return <g key={balok[0]?.titik}>{gambar}</g>;

        const aktif = isi.id_ruangan === dipilih;
        const keadaan = isi.status ? TULISAN_STATUS[isi.status].toLowerCase() : "aman";
        const nama = `${isi.nama}, ${keadaan}`;
        return (
          <Link
            key={isi.id_ruangan}
            href={buatHref(isi.id_ruangan)}
            scroll={false}
            prefetch={false}
            aria-label={nama}
            aria-current={aktif ? "true" : undefined}
            className={cn(
              "outline-none focus-visible:stroke-aksi focus-visible:stroke-4",
              aktif && "animate-naik stroke-tua stroke-[2.5]",
            )}
          >
            <title>{nama}</title>
            {gambar}
          </Link>
        );
      })}
      {/* Tulisan digambar terakhir supaya tidak tertutup balok di depannya. */}
      {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: <g> tidak bisa menerima fokus. */}
      <g aria-hidden="true" className="pointer-events-none stroke-none font-bold">
        {label.map(({ ruangan: { id_ruangan, label: tulisan }, x, y }) => (
          <text
            key={id_ruangan}
            x={x}
            y={y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={/^\d+$/.test(tulisan ?? "") ? ukuran.angka : ukuran.teks}
            className={cn(
              cari(id_ruangan)?.status === "Proses" ? "fill-permukaan" : "fill-teks",
              id_ruangan === dipilih && "animate-naik",
            )}
          >
            {tulisan}
          </text>
        ))}
      </g>
    </svg>
  );
}
