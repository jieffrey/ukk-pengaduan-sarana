"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { KonfirmasiHapus } from "@/components/konfirmasi-hapus";
import { PesanBerhasil } from "@/components/pesan";
import { TeksSalin } from "@/components/teks-salin";
import { Button } from "@/components/ui/button";
import { useSementara } from "@/hooks/use-sementara";
import { formatTanggalJam } from "@/lib/format";
import type { Gedung, Perangkat } from "@/lib/tipe";
import { FormPerangkat } from "./form-perangkat";

type Dibuka = { aksi: "tambah" } | { aksi: "kunci" | "hapus"; panel: Perangkat };

function Keadaan({ tersambung, terakhir_aktif }: Perangkat) {
  if (tersambung) return <p className="font-medium text-selesai-teks">Tersambung</p>;
  return (
    <p className="text-redup">
      {terakhir_aktif
        ? `Terakhir aktif ${formatTanggalJam(terakhir_aktif)}`
        : "Belum pernah tersambung"}
    </p>
  );
}

type Props = {
  daftar: Perangkat[];
  /** Gedung beserta ruangan yang belum punya panel. */
  daftarGedung: Gedung[];
};

/** Isi halaman panel: daftar beserta tombol tambah, ganti kunci, dan hapus. */
export function KelolaPerangkat({ daftar, daftarGedung }: Props) {
  const router = useRouter();
  const [dibuka, setDibuka] = useSementara<Dibuka>();
  const [berhasil, setBerhasil] = useState<string | null>(null);

  function buka(dialog: Dibuka) {
    setBerhasil(null);
    setDibuka(dialog);
  }

  return (
    <>
      <KepalaHalaman judul="Panel">
        <Button onClick={() => buka({ aksi: "tambah" })}>Tambah panel</Button>
      </KepalaHalaman>
      <PesanBerhasil pesan={berhasil} />
      {daftar.length === 0 ? (
        <p className="rounded-xl border bg-permukaan px-5 py-6">
          Belum ada panel. Siswa tetap bisa melapor lewat web dan aplikasi HP.
        </p>
      ) : (
        <ul className="divide-y rounded-xl border bg-permukaan">
          {daftar.map((panel) => (
            <li
              key={panel.id_perangkat}
              className="flex flex-wrap items-center justify-between gap-3 py-3 pr-3 pl-5"
            >
              <div className="min-w-0 space-y-1">
                <p className="font-medium wrap-anywhere">{panel.lokasi}</p>
                <Keadaan {...panel} />
                {panel.kartu_asing && panel.kartu_asing_pada && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex flex-wrap items-center gap-x-2">
                      Kartu belum terdaftar:
                      <TeksSalin
                        key={panel.kartu_asing}
                        teks={panel.kartu_asing}
                        nama="nomor kartu"
                      />
                    </div>
                    <p className="text-xs text-redup">
                      Ditempelkan {formatTanggalJam(panel.kartu_asing_pada)}
                    </p>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  aria-label={`Ganti kunci panel ${panel.nama_ruangan}`}
                  onClick={() => buka({ aksi: "kunci", panel })}
                >
                  Ganti kunci
                </Button>
                <Button
                  variant="destructive"
                  aria-label={`Hapus panel ${panel.nama_ruangan}`}
                  onClick={() => buka({ aksi: "hapus", panel })}
                >
                  Hapus
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {(dibuka?.aksi === "tambah" || dibuka?.aksi === "kunci") && (
        <FormPerangkat
          panel={dibuka.aksi === "kunci" ? dibuka.panel : null}
          daftarGedung={daftarGedung}
          tutup={() => setDibuka(null)}
        />
      )}
      {dibuka?.aksi === "hapus" && (
        <KonfirmasiHapus
          nama={`Panel ${dibuka.panel.nama_ruangan}`}
          path={`/perangkat/${dibuka.panel.id_perangkat}`}
          tutup={() => setDibuka(null)}
          selesai={(pesan) => {
            setDibuka(null);
            setBerhasil(pesan);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
