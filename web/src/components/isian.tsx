import type { ComponentProps, ReactNode } from "react";

/** Kelas tampilan untuk input, select, dan textarea. */
export const KELAS_ISIAN =
  "min-h-11 w-full rounded-md border border-garis-tegas bg-permukaan px-3 py-2 disabled:opacity-60";

/** Label, isian, dan petunjuk yang tersusun ke bawah. */
export function Isian({
  label,
  petunjuk,
  children,
}: {
  label: string;
  petunjuk?: string;
  children: ReactNode;
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: isian dikirim lewat children.
    <label className="block">
      <span className="mb-1 block font-semibold">{label}</span>
      {children}
      {petunjuk && <span className="mt-1 block text-sm text-redup">{petunjuk}</span>}
    </label>
  );
}

/** Isian teks satu baris beserta labelnya. */
export function IsianTeks({
  label,
  petunjuk,
  ...sisa
}: ComponentProps<"input"> & { label: string; petunjuk?: string }) {
  return (
    <Isian label={label} petunjuk={petunjuk}>
      <input className={KELAS_ISIAN} {...sisa} />
    </Isian>
  );
}
