import { cn } from "cn";
import type { FocusEvent, KeyboardEvent, ReactNode } from "react";
import { gambarDenah, type RuanganDenah } from "@/features/denah/denah";
import { gabungPerRuangan, warnaBidang } from "@/features/denah/peta-denah";
import { LANTAI_CONTOH, RUANGAN_CONTOH } from "./denah-contoh";

const LEBAR = 1000;
const TINGGI = 640;

type Props = {
  /** Yang dibacakan pembaca layar untuk denah ini. */
  nama: string;
  /** Ruangan yang terangkat, atau null. */
  dipilih: number | null;
  /** Status ruangan yang terangkat. Null berarti aman. */
  status: "Menunggu" | "Proses" | null;
  /** Kelas warna alas gedung, disesuaikan dengan warna bidang di belakangnya. */
  alas: string;
  /** Kalau diisi, tiap ruangan jadi tombol. */
  tekan?: (idRuangan: number) => void;
  /** Tulisan tentang ruangan yang terangkat. Tampil di atas lapangan, supaya tidak menutupi ruangan. */
  keterangan?: ReactNode;
};

// Denahnya tetap diam di layar walaupun layar pertama sudah lewat. Kalau ruangannya difokus lewat
// Tab dari bawah, layar pertama digulir kembali supaya fokusnya terlihat.
function perlihatkan(event: FocusEvent<SVGGElement>) {
  if (!event.currentTarget.matches(":focus-visible")) return;
  event.currentTarget.closest("section")?.scrollIntoView({ block: "nearest" });
}

/** Membuat sebuah ruangan bisa ditekan dengan mouse, jari, Enter, dan Spasi. */
function tombolRuangan(ruangan: RuanganDenah, aktif: boolean, tekan: (id: number) => void) {
  return {
    role: "button",
    tabIndex: 0,
    "aria-label": ruangan.nama ?? undefined,
    "aria-pressed": aktif,
    onFocus: perlihatkan,
    onClick: () => tekan(ruangan.id_ruangan),
    onKeyDown: (event: KeyboardEvent) => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      tekan(ruangan.id_ruangan);
    },
  };
}

/** Denah lantai 3 dengan data contoh. Dipakai di layar pertama dan di perjalanan laporan. */
export function GambarContoh({ nama, dipilih, status, alas, tekan, keterangan }: Props) {
  const denah = gambarDenah(RUANGAN_CONTOH, LANTAI_CONTOH, dipilih, LEBAR, TINGGI);
  const lapangan = denah.label.find((satu) => satu.ruangan.sisi === "tengah");

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${LEBAR} ${TINGGI}`}
        role={tekan ? "group" : "img"}
        aria-label={nama}
        className="pointer-events-auto block w-full overflow-visible stroke-denah-garis stroke-1 [stroke-linejoin:round]"
      >
        <polygon points={denah.alas} className={cn("stroke-none", alas)} />
        {gabungPerRuangan(denah.bidang).map((balok) => {
          const ruangan = balok[0]?.ruangan ?? null;
          const aktif = ruangan !== null && ruangan.id_ruangan === dipilih;
          const bisaDitekan = tekan && ruangan?.nama && !ruangan.datar;
          return (
            <g
              key={ruangan?.id_ruangan ?? balok[0]?.titik}
              {...(bisaDitekan && tombolRuangan(ruangan, aktif, tekan))}
              className={cn(
                bisaDitekan &&
                  "group cursor-pointer outline-none focus-visible:stroke-aksi focus-visible:stroke-6",
                aktif && "animate-naik stroke-tua stroke-3",
              )}
            >
              {balok.map(({ titik, muka }) => (
                <polygon
                  key={muka}
                  points={titik}
                  className={cn(
                    "transition-[fill] duration-300",
                    warnaBidang(muka, ruangan && { ...ruangan, status: aktif ? status : null }),
                    bisaDitekan && !aktif && muka === "atas" && "group-hover:fill-aksi-muda",
                  )}
                />
              ))}
            </g>
          );
        })}
        {/* Tulisan digambar terakhir supaya tidak tertutup balok di depannya. */}
        {/* biome-ignore lint/a11y/noAriaHiddenOnFocusable: <g> tidak bisa menerima fokus. */}
        <g aria-hidden="true" className="pointer-events-none stroke-none font-bold">
          {denah.label.map(({ ruangan, x, y }) => {
            const aktif = ruangan.id_ruangan === dipilih;
            return (
              <text
                key={ruangan.id_ruangan}
                x={x}
                y={y}
                textAnchor="middle"
                dominantBaseline="central"
                className={cn(
                  /^\d+$/.test(ruangan.label ?? "")
                    ? "text-[34px] lg:text-[26px]"
                    : "text-[26px] lg:text-[19px]",
                  aktif && status === "Proses" ? "fill-permukaan" : "fill-teks",
                  aktif && "animate-naik",
                )}
              >
                {ruangan.label}
              </text>
            );
          })}
        </g>
      </svg>
      {tekan && (
        <div role="status" className="pointer-events-none">
          {keterangan && lapangan && (
            <div
              className="absolute w-max -translate-1/2 rounded-lg bg-teks px-2.5 py-1.5 text-permukaan lg:px-3.5 lg:py-2"
              style={{
                left: `${(lapangan.x / LEBAR) * 100}%`,
                top: `${(lapangan.y / TINGGI) * 100}%`,
              }}
            >
              {keterangan}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
