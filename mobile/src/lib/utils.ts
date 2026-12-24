import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// font-semibold di sini memilih nama font, jadi harus menggantikan font-sans, bukan melengkapinya.
const gabungKelas = extendTailwindMerge({
  override: {
    classGroups: {
      "font-family": [{ font: ["sans", "medium", "semibold", "bold"] }],
      "font-weight": [],
    },
  },
});

/** Menggabungkan className. Kalau ada yang bertabrakan, yang terakhir dipakai. */
export function cn(...kelas: ClassValue[]): string {
  return gabungKelas(clsx(kelas));
}
