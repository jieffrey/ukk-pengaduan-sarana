import { cn } from "cn";
import Image from "next/image";

type Props = { id: number; lokasi: string; className?: string };

/** Foto sebuah aspirasi. Browser mengambilnya lewat /api/v1, jadi cookie login ikut terkirim. */
export function FotoAspirasi({ id, lokasi, className }: Props) {
  return (
    <div className={cn("relative h-72 overflow-hidden rounded-xl bg-lembut", className)}>
      <Image
        src={`/api/v1/aspirasi/${id}/foto`}
        alt={`Foto dari ${lokasi}`}
        fill
        unoptimized
        className="object-contain"
      />
    </div>
  );
}
