"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { KonfirmasiHapus } from "@/components/konfirmasi-hapus";
import { PesanBerhasil } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { useDialog } from "@/hooks/use-dialog";
import type { Siswa } from "@/lib/tipe";
import { FormSiswa } from "./form-siswa";

type Dibuka = { aksi: "tambah" } | { aksi: "ubah" | "hapus"; siswa: Siswa };

const KEPALA = "px-3 py-3 text-sm font-semibold text-redup";
const SEL = "block md:table-cell md:px-3 md:py-2";

/** Tabel siswa beserta tombol tambah, ubah, dan hapus. Input: daftar siswa dan kata pencarian. */
export function KelolaSiswa({ daftar, cari }: { daftar: Siswa[]; cari: string }) {
  const router = useRouter();
  const [dibuka, setDibuka] = useDialog<Dibuka>();
  const [berhasil, setBerhasil] = useState<string | null>(null);

  function buka(dialog: Dibuka) {
    setBerhasil(null);
    setDibuka(dialog);
  }

  function selesai(pesan: string) {
    setDibuka(null);
    setBerhasil(pesan);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <Button onClick={() => buka({ aksi: "tambah" })}>Tambah siswa</Button>
      <PesanBerhasil pesan={berhasil} />
      {daftar.length === 0 ? (
        <p className="border-y border-garis py-6">
          {cari ? `Tidak ada siswa yang cocok dengan "${cari}".` : "Belum ada siswa."}
        </p>
      ) : (
        <>
          <p className="text-redup">{daftar.length} siswa</p>
          <table className="block w-full border-y border-garis bg-permukaan md:table">
            <thead className="sr-only md:not-sr-only md:table-header-group">
              <tr className="border-b border-garis text-left">
                <th className={KEPALA}>NIS</th>
                <th className={KEPALA}>Nama</th>
                <th className={KEPALA}>Kelas</th>
                <th className={KEPALA}>Aksi</th>
              </tr>
            </thead>
            <tbody className="block divide-y divide-garis md:table-row-group">
              {daftar.map((siswa) => (
                <tr key={siswa.nis} className="block space-y-1 p-3 md:table-row md:p-0">
                  <td className={SEL}>{siswa.nis}</td>
                  <td className={`${SEL} font-bold wrap-anywhere`}>{siswa.nama}</td>
                  <td className={SEL}>{siswa.kelas}</td>
                  <td className={SEL}>
                    <span className="flex gap-2">
                      <Button
                        variant="outline"
                        aria-label={`Ubah ${siswa.nama}`}
                        onClick={() => buka({ aksi: "ubah", siswa })}
                      >
                        Ubah
                      </Button>
                      <Button
                        variant="destructive"
                        aria-label={`Hapus ${siswa.nama}`}
                        onClick={() => buka({ aksi: "hapus", siswa })}
                      >
                        Hapus
                      </Button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      {(dibuka?.aksi === "tambah" || dibuka?.aksi === "ubah") && (
        <FormSiswa
          siswa={dibuka.aksi === "ubah" ? dibuka.siswa : null}
          tutup={() => setDibuka(null)}
          selesai={selesai}
        />
      )}
      {dibuka?.aksi === "hapus" && (
        <KonfirmasiHapus
          nama={dibuka.siswa.nama}
          path={`/siswa/${dibuka.siswa.nis}`}
          tutup={() => setDibuka(null)}
          selesai={selesai}
        />
      )}
    </div>
  );
}
