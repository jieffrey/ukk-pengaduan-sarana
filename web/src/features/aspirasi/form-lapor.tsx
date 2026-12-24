"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { kirim, pesanError } from "@/lib/api-browser";
import type { Kategori } from "@/lib/tipe";
import { PilihFoto } from "./pilih-foto";
import { PilihKategori } from "./pilih-kategori";
import { useTebakan } from "./use-tebakan";

type Props = { idRuangan: number; daftarKategori: Kategori[] };

/**
 * Form lapor untuk ruangan yang sudah dipilih. Setelah terkirim, siswa diarahkan ke progresnya.
 * Kalau pengirimannya gagal, semua isian tetap ada.
 */
export function FormLapor({ idRuangan, daftarKategori }: Props) {
  const router = useRouter();
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [foto, setFoto] = useState<File | null>(null);
  // Kategori yang ditekan siswa sendiri. Selama masih kosong, yang terpilih adalah tebakan dari foto.
  const [pilihan, setPilihan] = useState<number | null>(null);
  const { tebakan, menunggu } = useTebakan(foto);
  // Diganti setelah terkirim supaya isian foto kembali kosong, termasuk pesan gagalnya.
  const [urutanKirim, setUrutanKirim] = useState(0);

  async function kirimLaporan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const isi = new FormData(form);
    isi.set("id_ruangan", String(idRuangan));
    setGagal(null);
    setMemproses(true);
    try {
      const { id_aspirasi } = await kirim<{ id_aspirasi: number }>("POST", "/aspirasi", isi);
      // Next.js menyimpan halaman ini di memori, jadi isinya dikosongkan sendiri.
      form.reset();
      setFoto(null);
      setPilihan(null);
      setUrutanKirim((urutan) => urutan + 1);
      // Form ini diganti dari riwayat browser, supaya tombol Back tidak kembali ke form kosong.
      router.replace(`/siswa/aspirasi/${id_aspirasi}`);
    } catch (error) {
      setGagal(pesanError(error));
    } finally {
      setMemproses(false);
    }
  }

  return (
    <form
      onSubmit={kirimLaporan}
      className="-mb-28 flex grow flex-col gap-4.5 md:mb-0 md:grow-0 md:rounded-xl md:border md:bg-permukaan md:p-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-8"
    >
      <PilihFoto key={urutanKirim} file={foto} ubah={setFoto} />
      <div className="flex grow flex-col gap-4.5 md:gap-5">
        <PilihKategori
          daftar={daftarKategori}
          dipilih={pilihan ?? tebakan?.id_kategori ?? null}
          pilih={setPilihan}
          tebakan={pilihan === null && tebakan ? tebakan.ket_kategori : null}
          mengenaliFoto={pilihan === null && menunggu}
        />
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
