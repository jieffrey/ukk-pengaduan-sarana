"use client";

import { useRouter } from "next/navigation";
import { useEffect, useOptimistic, useState, useTransition } from "react";
import { Isian } from "@/components/isian";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { formatBulan, TULISAN_STATUS } from "@/lib/format";
import type { Kategori, Siswa } from "@/lib/tipe";
import { type NamaFilter, type NilaiFilter, susunQuery } from "./filter";

type PropsTanggal = { nilai: string; ubah: (isi: string) => void };

function IsianTanggal({ nilai, ubah }: PropsTanggal) {
  const [isi, setIsi] = useState(nilai);
  // Ikut berubah kalau filternya dihapus atau tombol Back ditekan.
  useEffect(() => setIsi(nilai), [nilai]);

  function ganti(baru: string) {
    setIsi(baru);
    // Saat tahun diketik, nilainya sempat jadi 0002, 0020, lalu 0202. Tunggu sampai lengkap.
    if (!baru || baru >= "2000") ubah(baru);
  }
  return <Input type="date" value={isi} onChange={(event) => ganti(event.target.value)} />;
}

type Props = {
  filter: NilaiFilter;
  daftarSiswa: Siswa[];
  daftarKategori: Kategori[];
  /** Bulan yang bisa dipilih, berformat YYYY-MM. */
  daftarBulan: string[];
};

/** Lima pilihan filter aspirasi. Tiap perubahan langsung ditulis ke alamat halaman. */
export function FormFilter({ filter, daftarSiswa, daftarKategori, daftarBulan }: Props) {
  const router = useRouter();
  const [memuat, mulai] = useTransition();
  // Pilihannya langsung terlihat berubah, tabelnya menyusul setelah data baru datang.
  const [nilai, setNilai] = useOptimistic(filter);

  function ubah(nama: NamaFilter, isi: string) {
    const baru = { ...nilai, [nama]: isi };
    mulai(() => {
      setNilai(baru);
      router.push(`/admin/aspirasi?${susunQuery(baru)}`, { scroll: false });
    });
  }

  return (
    <search
      aria-label="Filter aspirasi"
      aria-busy={memuat}
      className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5"
    >
      <Isian label="Tanggal">
        <IsianTanggal nilai={nilai.tanggal ?? ""} ubah={(isi) => ubah("tanggal", isi)} />
      </Isian>
      <Isian label="Bulan">
        <NativeSelect
          value={nilai.bulan ?? ""}
          onChange={(event) => ubah("bulan", event.target.value)}
        >
          <option value="">Semua bulan</option>
          {daftarBulan.map((bulan) => (
            <option key={bulan} value={bulan}>
              {formatBulan(bulan)}
            </option>
          ))}
        </NativeSelect>
      </Isian>
      <Isian label="Siswa">
        <NativeSelect value={nilai.nis ?? ""} onChange={(event) => ubah("nis", event.target.value)}>
          <option value="">Semua siswa</option>
          {daftarSiswa.map((siswa) => (
            <option key={siswa.nis} value={siswa.nis}>
              {siswa.nama} ({siswa.kelas})
            </option>
          ))}
        </NativeSelect>
      </Isian>
      <Isian label="Kategori">
        <NativeSelect
          value={nilai.id_kategori ?? ""}
          onChange={(event) => ubah("id_kategori", event.target.value)}
        >
          <option value="">Semua kategori</option>
          {daftarKategori.map((kategori) => (
            <option key={kategori.id_kategori} value={kategori.id_kategori}>
              {kategori.ket_kategori}
            </option>
          ))}
        </NativeSelect>
      </Isian>
      <Isian label="Status">
        <NativeSelect
          value={nilai.status ?? ""}
          onChange={(event) => ubah("status", event.target.value)}
        >
          <option value="">Semua status</option>
          {Object.entries(TULISAN_STATUS).map(([status, teks]) => (
            <option key={status} value={status}>
              {teks}
            </option>
          ))}
        </NativeSelect>
      </Isian>
    </search>
  );
}
