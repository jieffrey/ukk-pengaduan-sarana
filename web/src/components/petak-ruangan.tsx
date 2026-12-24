import { cn } from "cn";
import { MapPin } from "lucide-react";

function ukuranHuruf(label: string): string {
  if (/^\d+$/.test(label)) return "text-[19px]";
  return label.length > 4 ? "text-[11px]" : "text-sm";
}

/** Kotak kecil berisi nama singkat ruangan. Aspirasi lama tanpa ruangan memakai ikon lokasi. */
export function PetakRuangan({ label, className }: { label: string | null; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-11.5 min-w-12.5 shrink-0 place-items-center rounded-[10px] px-1 text-center leading-tight font-bold",
        ukuranHuruf(label ?? ""),
        className,
      )}
    >
      {label ?? <MapPin className="size-5" />}
    </span>
  );
}
