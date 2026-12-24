"use client";

import { Area, AreaChart } from "@/components/charts/area-chart";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip/chart-tooltip";
import { TooltipContent } from "@/components/charts/tooltip/tooltip-content";
import { XAxis } from "@/components/charts/x-axis";
import { YAxis } from "@/components/charts/y-axis";
import { formatBulan, formatBulanSingkat } from "@/lib/format";
import type { Dashboard } from "@/lib/tipe";

const WARNA_MASUK = "var(--chart-1)";
const WARNA_SELESAI = "var(--chart-2)";

/** Grafik jumlah laporan yang masuk dan yang diselesaikan tiap bulan. */
export function GrafikLaporan({ perBulan }: { perBulan: Dashboard["per_bulan"] }) {
  const data = perBulan.map((baris) => ({
    ...baris,
    date: new Date(`${baris.bulan}-01T00:00:00+07:00`),
  }));
  const isi = perBulan
    .map(({ bulan, masuk, selesai }) => `${formatBulan(bulan)} masuk ${masuk}, selesai ${selesai}`)
    .join("; ");

  return (
    <>
      <ul className="flex gap-4.5 text-[13px] font-medium">
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-chart-1" />
          Masuk
        </li>
        <li className="flex items-center gap-2">
          <span className="size-2.5 rounded-full bg-chart-2" />
          Selesai
        </li>
      </ul>
      <div role="img" aria-label={isi}>
        <AreaChart
          data={data}
          className="h-60"
          aspectRatio="auto"
          margin={{ top: 10, right: 16, bottom: 38, left: 30 }}
          animationDuration={0}
          yDomainTween={false}
        >
          <Grid
            strokeDasharray="4 5"
            highlightRowValues={[0]}
            highlightRowStroke="var(--chart-5)"
          />
          <Area
            dataKey="masuk"
            fill={WARNA_MASUK}
            fillOpacity={0.13}
            gradientToOpacity={0.13}
            strokeWidth={3}
            showHighlight={false}
          />
          <Area
            dataKey="selesai"
            fill={WARNA_SELESAI}
            fillOpacity={0}
            strokeWidth={3}
            showHighlight={false}
          />
          <XAxis
            numTicks={data.length}
            labels={perBulan.map(({ bulan }) => formatBulanSingkat(bulan))}
            hoverEffect="none"
          />
          {/* Jumlah laporan selalu bulat, jadi garis bantu di antaranya tidak diberi angka. */}
          <YAxis formatValue={(angka) => (Number.isInteger(angka) ? String(angka) : "")} />
          <ChartTooltip
            showDatePill={false}
            damping={0}
            springConfig={{ stiffness: 1000, damping: 100 }}
            content={({ index }) => {
              const baris = perBulan[index];
              if (!baris) return null;
              return (
                <TooltipContent
                  title={formatBulan(baris.bulan)}
                  rows={[
                    { color: WARNA_MASUK, label: "Masuk", value: baris.masuk },
                    { color: WARNA_SELESAI, label: "Selesai", value: baris.selesai },
                  ]}
                />
              );
            }}
          />
        </AreaChart>
      </div>
    </>
  );
}
