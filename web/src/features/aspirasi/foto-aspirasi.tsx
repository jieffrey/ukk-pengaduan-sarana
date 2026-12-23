import Image from "next/image";

/** Foto sebuah aspirasi. Browser mengambilnya lewat /api/v1, jadi cookie login ikut terkirim. */
export function FotoAspirasi({ id, lokasi }: { id: number; lokasi: string }) {
  return (
    <div className="relative h-72 rounded-md border border-garis bg-permukaan">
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
