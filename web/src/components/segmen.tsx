import { cn } from "cn";
import Link from "next/link";
import type { ChangeEvent } from "react";

const WADAH =
  "flex max-w-full overflow-x-auto rounded-[10px] bg-lembut p-[3px] text-sm font-medium";
const PILIHAN =
  "flex min-h-11 grow items-center justify-center rounded-[7px] px-4 whitespace-nowrap";
const AKTIF = "bg-permukaan font-semibold shadow-segmen";

/** `singkat` menggantikan `teks` di HP, supaya semua pilihan muat satu baris. */
type Tautan = { teks: string; singkat?: string; href: string; aktif: boolean };

/**
 * Deretan pilihan yang mengubah alamat halaman, jadi pilihannya tetap ada saat di-refresh.
 * Input: nama kelompok untuk pembaca layar dan daftar tautan.
 */
export function SegmenTautan({ label, daftar }: { label: string; daftar: Tautan[] }) {
  return (
    <nav aria-label={label} className={WADAH}>
      {daftar.map(({ teks, singkat, href, aktif }) => (
        <Link
          key={href}
          href={href}
          scroll={false}
          aria-current={aktif ? "true" : undefined}
          className={cn(PILIHAN, aktif && AKTIF)}
        >
          {singkat ? (
            <>
              <span className="md:hidden">{singkat}</span>
              <span className="hidden md:inline">{teks}</span>
            </>
          ) : (
            teks
          )}
        </Link>
      ))}
    </nav>
  );
}

type Radio<T extends string> = {
  label: string;
  nama: string;
  daftar: { teks: string; nilai: T }[];
  dipilih: T;
  pilih: (nilai: T) => void;
};

/** Deretan pilihan di dalam form. Isinya radio biasa, jadi bisa digeser dengan tombol panah. */
export function SegmenRadio<T extends string>({ label, nama, daftar, dipilih, pilih }: Radio<T>) {
  return (
    <fieldset>
      <legend className="sr-only">{label}</legend>
      <div className={WADAH}>
        {daftar.map(({ teks, nilai }) => (
          <label
            key={nilai}
            className={cn(
              PILIHAN,
              "cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-aksi",
              nilai === dipilih && AKTIF,
            )}
          >
            <input
              type="radio"
              name={nama}
              value={nilai}
              checked={nilai === dipilih}
              onChange={(event: ChangeEvent<HTMLInputElement>) => pilih(event.target.value as T)}
              className="sr-only"
            />
            {teks}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
