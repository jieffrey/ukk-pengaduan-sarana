import { cn } from "cn";
import type { Langkah } from "./langkah";

/** Garis waktu aspirasi dari atas ke bawah. Langkah yang belum tercapai digambar kosong. */
export function GarisWaktu({ langkah }: { langkah: Langkah[] }) {
  return (
    <ol>
      {langkah.map(({ id, judul, keterangan, tercapai, catatan }, urutan) => {
        const berikutnya = langkah[urutan + 1];
        return (
          <li key={id} className="flex gap-3.5">
            <span aria-hidden="true" className="flex flex-col items-center">
              <span
                className={cn(
                  "size-4.5 rounded-full",
                  tercapai ? "bg-aksi" : "border-2 border-garis-isian bg-permukaan",
                )}
              />
              {berikutnya && (
                <span
                  className={cn("w-0.5 grow", berikutnya.tercapai ? "bg-aksi" : "bg-garis-tombol")}
                />
              )}
            </span>
            <div className={cn("-mt-0.5 min-w-0 grow", berikutnya && "pb-4")}>
              <p className="font-semibold">{judul}</p>
              <p className="text-[13px] text-redup">{keterangan}</p>
              {catatan.map((satu) => (
                <div key={satu.id} className="mt-2 rounded-lg bg-lembut px-3.5 py-2.5">
                  <p className="whitespace-pre-line wrap-anywhere">{satu.teks}</p>
                  {!keterangan.startsWith(satu.waktu) && (
                    <p className="mt-1 text-xs text-redup">{satu.waktu}</p>
                  )}
                </div>
              ))}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
