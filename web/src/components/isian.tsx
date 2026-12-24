import type { ReactNode } from "react";

/** Label, isian, dan petunjuk yang tersusun ke bawah. Input: satu komponen isian sebagai children. */
export function Isian({
  label,
  petunjuk,
  children,
}: {
  label: string;
  petunjuk?: ReactNode;
  children: ReactNode;
}) {
  return (
    // biome-ignore lint/a11y/noLabelWithoutControl: isian dikirim lewat children.
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {petunjuk && <span className="mt-1.5 block text-xs text-redup">{petunjuk}</span>}
    </label>
  );
}
