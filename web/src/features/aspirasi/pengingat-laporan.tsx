"use client";

import Link from "next/link";
import { useState } from "react";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { kirim, pesanError } from "@/lib/api-browser";
import { formatTanggal, TULISAN_STATUS } from "@/lib/format";
import type { Kategori } from "@/lib/tipe";
import type { LaporanAktif } from "./laporan-aktif";

// Isinya bisa barang apa saja, jadi dua laporan di kategori ini belum tentu tentang hal yang sama.
const KATEGORI_LAINNYA = "Lainnya";

type Props = {
  laporan: LaporanAktif;
  kategori: Kategori;
  namaRuangan: string;
  setelahIkut: () => void;
};

/**
 * Pengingat di form lapor kalau kategori yang dipilih sudah dilaporkan di ruangan itu. Siswa bisa
 * ikut di laporan yang ada, atau menutup pengingat ini dan tetap mengirim laporan baru.
 */
export function PengingatLaporan({ laporan, kategori, namaRuangan, setelahIkut }: Props) {
  const [ditutup, setDitutup] = useState(false);
  const [memproses, setMemproses] = useState(false);
  const [gagal, setGagal] = useState<string | null>(null);

  const laporanSama = [
    ...laporan.milikSaya.map((a) => ({ ...a, milikSaya: true, sudah_ikut: false })),
    ...laporan.milikSiswaLain.map((a) => ({ ...a, milikSaya: false })),
  ].filter((a) => a.id_kategori === kategori.id_kategori);

  if (ditutup || laporanSama.length === 0 || kategori.ket_kategori === KATEGORI_LAINNYA) {
    return null;
  }

  async function ikut(id: number) {
    setGagal(null);
    setMemproses(true);
    try {
      await kirim("PUT", `/aspirasi/${id}/dukungan`);
      setelahIkut();
    } catch (error) {
      setGagal(pesanError(error));
    } finally {
      setMemproses(false);
    }
  }

  const tombolTutup = (
    <Button variant="outline" onClick={() => setDitutup(true)}>
      Bukan, ini beda
    </Button>
  );
  const sendirian = laporanSama.length === 1;

  return (
    <div className="mt-3.5 space-y-3 rounded-lg border border-garis-tombol bg-lembut px-3.5 py-3">
      <p className="font-semibold wrap-anywhere">
        {kategori.ket_kategori} di {namaRuangan} sudah dilaporkan
      </p>
      {/* Di atas daftarnya, supaya di HP tidak tertutup tombol Kirim laporan. */}
      <PesanGagal pesan={gagal} />
      <ul className="space-y-3">
        {laporanSama.map((a) => (
          <li key={a.id_aspirasi} className="space-y-1.5">
            <p className="line-clamp-2 wrap-anywhere">"{a.ket}"</p>
            <p className="text-[13px] text-redup">
              {formatTanggal(a.dibuat_pada)}, {TULISAN_STATUS[a.status].toLowerCase()},{" "}
              {a.jumlah_dukungan + 1} siswa
            </p>
            {a.milikSaya && <p>Kamu sudah melaporkan ini</p>}
            {a.sudah_ikut && <p>Kamu sudah ikut di laporan ini</p>}
            <div className="flex flex-wrap items-center gap-2.5">
              {a.milikSaya && (
                <Link
                  href={`/siswa/aspirasi/${a.id_aspirasi}`}
                  className="inline-flex min-h-11 items-center font-medium text-aksi underline underline-offset-4"
                >
                  Lihat progres
                </Link>
              )}
              {!a.milikSaya && !a.sudah_ikut && (
                <Button disabled={memproses} onClick={() => ikut(a.id_aspirasi)}>
                  Saya juga
                </Button>
              )}
              {sendirian && tombolTutup}
            </div>
          </li>
        ))}
      </ul>
      {!sendirian && tombolTutup}
    </div>
  );
}
