"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { KonfirmasiHapus } from "@/components/konfirmasi-hapus";
import { PesanBerhasil } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { useDialog } from "@/hooks/use-dialog";
import type { Kategori } from "@/lib/tipe";
import { FormKategori } from "./form-kategori";

type Dibuka = { aksi: "tambah" } | { aksi: "ubah" | "hapus"; kategori: Kategori };

/** Daftar kategori beserta tombol tambah, ubah, dan hapus. */
export function KelolaKategori({ daftar }: { daftar: Kategori[] }) {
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
    <div className="max-w-2xl space-y-4">
      <Button onClick={() => buka({ aksi: "tambah" })}>Tambah kategori</Button>
      <PesanBerhasil pesan={berhasil} />
      {daftar.length === 0 ? (
        <p className="border-y border-garis py-6">
          Belum ada kategori. Siswa baru bisa mengirim aspirasi setelah ada kategori.
        </p>
      ) : (
        <ul className="divide-y divide-garis border-y border-garis bg-permukaan">
          {daftar.map((kategori) => (
            <li
              key={kategori.id_kategori}
              className="flex flex-wrap items-center justify-between gap-3 px-3 py-2"
            >
              <span className="min-w-0">{kategori.ket_kategori}</span>
              <span className="flex gap-2">
                <Button
                  variant="outline"
                  aria-label={`Ubah ${kategori.ket_kategori}`}
                  onClick={() => buka({ aksi: "ubah", kategori })}
                >
                  Ubah
                </Button>
                <Button
                  variant="destructive"
                  aria-label={`Hapus ${kategori.ket_kategori}`}
                  onClick={() => buka({ aksi: "hapus", kategori })}
                >
                  Hapus
                </Button>
              </span>
            </li>
          ))}
        </ul>
      )}

      {(dibuka?.aksi === "tambah" || dibuka?.aksi === "ubah") && (
        <FormKategori
          kategori={dibuka.aksi === "ubah" ? dibuka.kategori : null}
          tutup={() => setDibuka(null)}
          selesai={selesai}
        />
      )}
      {dibuka?.aksi === "hapus" && (
        <KonfirmasiHapus
          nama={dibuka.kategori.ket_kategori}
          path={`/kategori/${dibuka.kategori.id_kategori}`}
          tutup={() => setDibuka(null)}
          selesai={selesai}
        />
      )}
    </div>
  );
}
