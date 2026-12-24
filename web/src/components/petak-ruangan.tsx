import { cn } from "cn";
import { MapPin } from "lucide-react";

/** Kotak kecil berisi nama singkat ruangan. Aspirasi lama tanpa ruangan memakai ikon lokasi. */
export function PetakRuangan({ label, className }: { label: string | null; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid h-11.5 min-w-11.5 shrink-0 place-items-center rounded-[10px] px-2 font-bold",
        /^\d+$/.test(label ?? "") ? "text-[19px]" : "text-sm",
        className,
      )}
    >
      {label ?? <MapPin className="size-5" />}
    </span>
  );
}
