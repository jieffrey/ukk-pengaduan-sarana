"use client";

import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { KepalaHalaman } from "@/components/kepala-halaman";
import { KonfirmasiHapus } from "@/components/konfirmasi-hapus";
import { PesanBerhasil } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Table, TableCell, TableHead, TableRow } from "@/components/ui/table";
import { useSementara } from "@/hooks/use-sementara";
import type { Siswa } from "@/lib/tipe";
import { FormSiswa } from "./form-siswa";

type Dibuka = { aksi: "tambah" } | { aksi: "ubah" | "hapus"; siswa: Siswa };

type Props = {
  daftar: Siswa[];
  cari: string;
  /** Form pencarian, ditaruh di antara judul dan tabel. */
  children: ReactNode;
};

/** Isi halaman siswa: tabel beserta tombol tambah, ubah, dan hapus. */
export function KelolaSiswa({ daftar, cari, children }: Props) {
  const router = useRouter();
  const [dibuka, setDibuka] = useSementara<Dibuka>();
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
    <>
      <KepalaHalaman judul="Siswa">
        <Button onClick={() => buka({ aksi: "tambah" })}>Tambah siswa</Button>
      </KepalaHalaman>
      {children}
      <PesanBerhasil pesan={berhasil} />
      {daftar.length === 0 ? (
        <p className="rounded-xl border bg-permukaan px-5 py-6 wrap-anywhere">
          {cari ? `Tidak ada siswa yang cocok dengan "${cari}".` : "Belum ada siswa."}
        </p>
      ) : (
        <>
          <Table className="min-w-160">
            <thead>
              <TableRow>
                <TableHead className="w-[20%]">NIS</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead className="w-[20%]">Kelas</TableHead>
                <TableHead className="w-[24%]">Aksi</TableHead>
              </TableRow>
            </thead>
            <tbody>
              {daftar.map((siswa) => (
                <TableRow key={siswa.nis}>
                  <TableCell className="text-redup">{siswa.nis}</TableCell>
                  <TableCell className="font-semibold wrap-break-word">{siswa.nama}</TableCell>
                  <TableCell>{siswa.kelas}</TableCell>
                  <TableCell className="flex gap-2 py-2">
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
                  </TableCell>
                </TableRow>
              ))}
            </tbody>
          </Table>
          <p className="text-redup">{daftar.length} siswa</p>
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
    </>
  );
}
