"use client";

import { PieCenter } from "@/components/charts/pie-center";
import { PieChart } from "@/components/charts/pie-chart";
import { PieSlice } from "@/components/charts/pie-slice";
import type { Dashboard } from "@/lib/tipe";

const JUMLAH_WARNA = 5;

/**
 * Memberi warna tiap kategori menurut urutan id, supaya warnanya tidak berubah saat jumlahnya
 * berubah. Kalau kategorinya lebih dari lima, yang terkecil digabung jadi "Kategori lain".
 * Input: kategori dari yang terbanyak. Output: bagian grafik yang ada isinya.
 */
function susunBagian(perKategori: Dashboard["per_kategori"]) {
  const muat = perKategori.length <= JUMLAH_WARNA;
  const utama = muat ? perKategori : perKategori.slice(0, JUMLAH_WARNA - 1);
  const urutanId = utama.map((baris) => baris.id_kategori).sort((a, b) => a - b);
  const bagian = utama.map((baris) => ({
    label: baris.ket_kategori,
    value: baris.jumlah,
    color: `var(--chart-${urutanId.indexOf(baris.id_kategori) + 1})`,
  }));
  if (!muat) {
    const sisa = perKategori
      .slice(utama.length)
      .reduce((jumlah, baris) => jumlah + baris.jumlah, 0);
    bagian.push({ label: "Kategori lain", value: sisa, color: `var(--chart-${JUMLAH_WARNA})` });
  }
  return bagian.filter(({ value }) => value > 0);
}

/** Grafik cincin jumlah laporan per kategori, dengan totalnya di tengah. */
export function GrafikKategori({ perKategori }: { perKategori: Dashboard["per_kategori"] }) {
  const bagian = susunBagian(perKategori);
  return (
    <>
      {/* Isi grafiknya sudah tertulis semua di daftar di bawahnya. */}
      <div aria-hidden="true" className="self-center">
        <PieChart
          data={bagian}
          size={164}
          innerRadius={59}
          padAngle={bagian.length > 1 ? 0.06 : 0}
          hoverOffset={6}
        >
          {bagian.map(({ label }, urutan) => (
            <PieSlice key={label} index={urutan} animate={false} hoverEffect="none" />
          ))}
          <PieCenter defaultLabel="laporan">
            {({ value, label }) => (
              <div className="text-center">
                <p className="text-[34px] leading-none font-bold tracking-tight">{value}</p>
                <p className="mt-1 text-xs text-redup">{label}</p>
              </div>
            )}
          </PieCenter>
        </PieChart>
      </div>
      <ul className="flex flex-wrap justify-center gap-x-3.5 gap-y-1.5 text-[13px]">
        {bagian.map(({ label, value, color }) => (
          <li key={label} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-full" style={{ backgroundColor: color }} />
            {label} <strong className="font-semibold">{value}</strong>
          </li>
        ))}
      </ul>
    </>
  );
}
