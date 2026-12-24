"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { kirim, pesanError } from "@/lib/api-browser";
import type { Kategori } from "@/lib/tipe";
import type { LaporanAktif } from "./laporan-aktif";
import { PengingatLaporan } from "./pengingat-laporan";
import { PilihFoto } from "./pilih-foto";
import { PilihKategori } from "./pilih-kategori";
import { useTebakan } from "./use-tebakan";

type Props = {
  ruangan: { id_ruangan: number; nama: string };
  daftarKategori: Kategori[];
  /** Laporan di ruangan ini yang belum Selesai, atau null kalau gagal diambil. */
  laporanAktif: LaporanAktif | null;
  /** Denah yang menampilkan ruangan ini. */
  halamanDenah: string;
};

/**
 * Form lapor untuk ruangan yang sudah dipilih. Setelah terkirim, siswa diarahkan ke progresnya.
 * Kalau pengirimannya gagal, semua isian tetap ada.
 */
export function FormLapor({ ruangan, daftarKategori, laporanAktif, halamanDenah }: Props) {
  const router = useRouter();
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [foto, setFoto] = useState<File | null>(null);
  // Kategori yang ditekan siswa sendiri. Selama masih kosong, yang terpilih adalah tebakan dari foto.
  const [pilihan, setPilihan] = useState<number | null>(null);
  const { tebakan, menunggu } = useTebakan(foto);
  const dipilih = pilihan ?? tebakan?.id_kategori ?? null;
  const kategoriDipilih = daftarKategori.find((k) => k.id_kategori === dipilih);
  // Diganti setelah selesai supaya semua isian kembali kosong, termasuk pesan gagalnya.
  const [urutanKirim, setUrutanKirim] = useState(0);

  // Next.js menyimpan halaman ini di memori, jadi isinya dikosongkan sendiri. Alamatnya diganti dari
  // riwayat browser, supaya tombol Back tidak kembali ke form kosong.
  function pindahKe(alamat: string) {
    setFoto(null);
    setPilihan(null);
    setUrutanKirim((urutan) => urutan + 1);
    router.replace(alamat);
  }

  async function kirimLaporan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isi = new FormData(event.currentTarget);
    isi.set("id_ruangan", String(ruangan.id_ruangan));
    setGagal(null);
    setMemproses(true);
    try {
      const { id_aspirasi } = await kirim<{ id_aspirasi: number }>("POST", "/aspirasi", isi);
      pindahKe(`/siswa/aspirasi/${id_aspirasi}`);
    } catch (error) {
      setGagal(pesanError(error));
    } finally {
      setMemproses(false);
    }
  }

  return (
    <form
      key={urutanKirim}
      onSubmit={kirimLaporan}
      className="-mb-28 flex grow flex-col gap-4.5 md:mb-0 md:grow-0 md:rounded-xl md:border md:bg-permukaan md:p-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8"
    >
      <PilihFoto file={foto} ubah={setFoto} />
      <div className="flex grow flex-col gap-4.5 md:gap-5">
        <div>
          <PilihKategori
            daftar={daftarKategori}
            dipilih={dipilih}
            pilih={setPilihan}
            tebakan={pilihan === null && tebakan ? tebakan.ket_kategori : null}
            mengenaliFoto={pilihan === null && menunggu}
          />
          <div aria-live="polite">
            {laporanAktif && kategoriDipilih && (
              // Kuncinya kategori, jadi pengingat yang sudah ditutup muncul lagi kalau diganti.
              <PengingatLaporan
                key={kategoriDipilih.id_kategori}
                laporan={laporanAktif}
                kategori={kategoriDipilih}
                namaRuangan={ruangan.nama}
                setelahIkut={() => pindahKe(halamanDenah)}
              />
            )}
          </div>
        </div>
        <Isian label="Ceritakan singkat">
          <Textarea
            name="ket"
            rows={4}
            maxLength={500}
            required
            placeholder="Contoh: AC menyala tapi tidak dingin"
            className="text-base"
          />
        </Isian>
        <div className="sticky bottom-0 -mx-4.5 mt-auto space-y-2.5 border-t bg-permukaan px-4.5 pt-3.5 pb-6 md:static md:m-0 md:border-0 md:p-0">
          <PesanGagal pesan={gagal} />
          <Button type="submit" disabled={memproses} className="min-h-13 w-full text-[15px]">
            {memproses ? "Mengirim..." : "Kirim laporan"}
          </Button>
        </div>
      </div>
    </form>
  );
}
