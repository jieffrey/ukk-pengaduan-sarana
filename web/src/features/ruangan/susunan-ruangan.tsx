import { cn } from "cn";
import Link from "next/link";
import type { Gedung, Ruangan, Sisi } from "@/lib/tipe";
import { adaDiLantai, alamatRuangan, isiSisi, NAMA_SISI } from "./letak";

type Props = { gedung: Gedung; lantai: number; dipilih: { sisi: Sisi; ruangan: Ruangan | null } };

const TEMPAT: Record<Sisi, string> = {
  atas: "col-span-3",
  kiri: "",
  tengah: "",
  kanan: "",
  bawah: "col-span-3",
  luar: "col-span-3",
};
const MENDATAR: Sisi[] = ["atas", "bawah", "luar"];

// Nama untuk pembaca layar. Diawali label yang terlihat, supaya petaknya juga bisa dipilih lewat
// perintah suara dengan menyebut tulisan di layar.
function namaPetak({ nama, label, urutan }: Ruangan): string {
  if (nama === null) return `Lorong, urutan ${urutan}`;
  return nama === label ? nama : `${label}, ${nama}`;
}

function Petak({ ruangan, href, aktif }: { ruangan: Ruangan; href: string; aktif: boolean }) {
  const lorong = ruangan.nama === null;
  return (
    <Link
      href={href}
      scroll={false}
      prefetch={false}
      aria-label={namaPetak(ruangan)}
      aria-current={aktif ? "true" : undefined}
      className={cn(
        // relative menaruh petak di atas tautan sisi yang menutupi seluruh kotak.
        "relative grid min-h-11.5 place-items-center rounded-md border px-1.5 text-center text-[13px] wrap-anywhere",
        lorong
          ? "border-dashed border-garis-isian text-redup"
          : "border-garis-tombol bg-permukaan font-semibold hover:bg-latar",
        aktif && "border-solid border-tua ring-1 ring-tua",
      )}
    >
      {ruangan.label ?? "Lorong"}
    </Link>
  );
}

function KotakSisi({ sisi, gedung, lantai, dipilih }: Props & { sisi: Sisi }) {
  const letak = { id_gedung: gedung.id_gedung, lantai, sisi };
  const isi = isiSisi(gedung, lantai, sisi);
  const aktif = sisi === dipilih.sisi;
  return (
    <section
      aria-label={NAMA_SISI[sisi]}
      className={cn(
        "relative flex min-w-0 flex-col gap-1.5 rounded-lg",
        aktif ? "border-2 border-aksi bg-aksi-muda p-1.75" : "border bg-latar p-2",
        TEMPAT[sisi],
      )}
    >
      {/* after:inset-0 membuat seluruh kotak bisa diklik untuk memilih sisi ini. */}
      <Link
        href={alamatRuangan(letak)}
        scroll={false}
        prefetch={false}
        aria-current={aktif ? "true" : undefined}
        className={cn(
          "flex min-h-9 items-center px-1 text-[13px] font-semibold after:absolute after:inset-0 after:rounded-lg",
          aktif && "text-aksi-tekan",
        )}
      >
        {NAMA_SISI[sisi]}
      </Link>
      {isi.length === 0 ? (
        <p className="py-3 text-center text-[13px] text-redup">Tidak ada</p>
      ) : (
        <div
          className={
            MENDATAR.includes(sisi)
              ? "grid grid-cols-[repeat(auto-fit,minmax(4rem,1fr))] gap-1.5"
              : "flex flex-col gap-1.5"
          }
        >
          {isi.map((ruangan) => (
            <Petak
              key={ruangan.id_ruangan}
              ruangan={ruangan}
              href={alamatRuangan(letak, ruangan.id_ruangan)}
              aktif={ruangan.id_ruangan === dipilih.ruangan?.id_ruangan}
            />
          ))}
        </div>
      )}
    </section>
  );
}

// Lapangan atau halaman. Terlihat dari semua lantai, tapi hanya bisa diatur dari lantai 1.
function KotakTengah({ gedung, lantai, dipilih }: Props) {
  const [tempat] = isiSisi(gedung, 1, "tengah");
  const kelas = cn(
    "grid min-h-47.5 place-items-center rounded-lg px-2 text-center font-semibold wrap-anywhere",
    tempat ? "bg-lapangan" : "border border-dashed border-garis-isian text-redup",
  );
  const teks = tempat?.nama ?? "Bagian tengah kosong";
  if (!adaDiLantai("tengah", lantai)) return <div className={kelas}>{teks}</div>;

  const aktif = dipilih.sisi === "tengah";
  return (
    <Link
      href={alamatRuangan({ id_gedung: gedung.id_gedung, lantai, sisi: "tengah" })}
      scroll={false}
      prefetch={false}
      aria-current={aktif ? "true" : undefined}
      className={cn(kelas, aktif && "border-2 border-solid border-aksi")}
    >
      {teks}
    </Link>
  );
}

/** Susunan ruangan satu lantai dilihat dari atas. Sisi dan petaknya bisa dipilih untuk diatur. */
export function SusunanRuangan(props: Props) {
  return (
    <div className="grid grow grid-cols-[minmax(84px,1fr)_minmax(0,3fr)_minmax(84px,1fr)] gap-2.5">
      <KotakSisi sisi="atas" {...props} />
      <KotakSisi sisi="kiri" {...props} />
      <KotakTengah {...props} />
      <KotakSisi sisi="kanan" {...props} />
      <KotakSisi sisi="bawah" {...props} />
      {adaDiLantai("luar", props.lantai) && <KotakSisi sisi="luar" {...props} />}
    </div>
  );
}
