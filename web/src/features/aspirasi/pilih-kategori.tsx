import { AirVent, Armchair, Lightbulb, type LucideIcon, Projector, Wrench } from "lucide-react";
import type { Kategori } from "@/lib/tipe";

// Kategori bisa ditambah admin, jadi yang belum punya ikon memakai kunci inggris.
const IKON: Record<string, LucideIcon> = {
  AC: AirVent,
  Lampu: Lightbulb,
  Proyektor: Projector,
  "Meja/Kursi": Armchair,
};

type Props = {
  daftar: Kategori[];
  dipilih: number | null;
  pilih: (id: number) => void;
  /** Nama kategori hasil tebakan dari foto, atau null kalau tidak ada. */
  tebakan: string | null;
  mengenaliFoto: boolean;
};

/** Pilihan kategori berupa kotak bergambar. Isinya radio, jadi nilainya ikut terkirim di form. */
export function PilihKategori({ daftar, dipilih, pilih, tebakan, mengenaliFoto }: Props) {
  return (
    <fieldset>
      {/* aria-live membuat pembaca layar menyebut tebakannya begitu muncul. */}
      <legend aria-live="polite" className="mb-2.5 font-semibold">
        {tebakan ? `Dari fotonya, ini ${tebakan}. ` : "Apa yang rusak? "}
        <span className="inline-block text-[13px] font-normal text-redup">
          {tebakan && "Salah? Pilih yang benar."}
          {mengenaliFoto && "Mengenali foto..."}
        </span>
      </legend>
      {/* Lebar terkecil tiap kotak mengikuti kata terpanjangnya, jadi namanya tidak terpotong. */}
      <div className="flex flex-wrap gap-1.5">
        {daftar.map(({ id_kategori, ket_kategori }) => {
          const Ikon = IKON[ket_kategori] ?? Wrench;
          return (
            <label
              key={id_kategori}
              className="relative flex min-h-20 grow basis-[58px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-garis-tombol py-2 text-center text-[11px] leading-tight font-semibold has-checked:border-aksi has-checked:bg-aksi-muda has-checked:text-aksi-tekan has-checked:ring-1 has-checked:ring-aksi has-checked:ring-inset has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-aksi"
            >
              <input
                type="radio"
                name="id_kategori"
                value={id_kategori}
                checked={id_kategori === dipilih}
                onChange={() => pilih(id_kategori)}
                required
                className="sr-only"
              />
              <Ikon aria-hidden="true" className="size-6 shrink-0" />
              {/* \u200B menandai tempat yang boleh dipotong, supaya "Meja/Kursi" pindah baris di "/". */}
              <span className="max-w-full wrap-break-word">
                {ket_kategori.replaceAll("/", "/\u200B")}
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
