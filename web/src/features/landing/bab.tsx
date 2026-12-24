import { cn } from "cn";
import type { ReactNode } from "react";
import { RUANG_22 } from "./denah-contoh";
import { GambarContoh } from "./gambar-contoh";
import gaya from "./layar.module.css";

type Props = {
  id?: string;
  judul: string;
  /** Kelas warna bidang dan tulisannya. */
  bidang: string;
  /** Kelas warna alas gedung. */
  alas: string;
  /** Keadaan Ruang 22 di bab ini. Null berarti aman. */
  status: "Menunggu" | "Proses" | null;
  /** Kalau false, Ruang 22 tidak terangkat lagi. */
  terangkat?: boolean;
  /** Yang dibacakan pembaca layar untuk denahnya. */
  namaDenah: string;
  children: ReactNode;
};

/** Satu bab perjalanan laporan: bidang warna, denah di tempat yang sama, dan tulisannya. */
export function Bab({
  id,
  judul,
  bidang,
  alas,
  status,
  terangkat = true,
  namaDenah,
  children,
}: Props) {
  return (
    <section id={id} className={cn(gaya.layar, gaya.layarBab, bidang)}>
      <div className={gaya.bab}>
        <h3 className="text-[clamp(2.25rem,3.6vw,3rem)] text-balance leading-[1.05] font-bold tracking-[-0.03em]">
          {judul}
        </h3>
        <div className="mt-4 max-w-[30rem] text-base text-pretty leading-[1.55] lg:mt-5 lg:text-lg">
          {children}
        </div>
      </div>
      <div className={gaya.panggung}>
        <div className={gaya.denah}>
          <GambarContoh
            nama={namaDenah}
            dipilih={terangkat ? RUANG_22 : null}
            status={status}
            alas={alas}
          />
        </div>
      </div>
    </section>
  );
}
