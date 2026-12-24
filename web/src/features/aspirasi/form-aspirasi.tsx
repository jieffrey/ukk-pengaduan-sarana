"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian, KELAS_ISIAN } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { Tombol } from "@/components/tombol";
import { kirim, pesanError } from "@/lib/api-browser";
import type { Gedung, Kategori } from "@/lib/tipe";
import { PilihFoto } from "./pilih-foto";

const PANJANG_KET = 500;

/** Form kirim aspirasi. Setelah berhasil, siswa diarahkan ke detail aspirasinya. */
export function FormAspirasi({
  daftarKategori,
  daftarGedung,
}: {
  daftarKategori: Kategori[];
  daftarGedung: Gedung[];
}) {
  const router = useRouter();
  const [ket, setKet] = useState("");
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  // Diganti setelah terkirim supaya isian foto kembali kosong.
  const [urutanKirim, setUrutanKirim] = useState(0);

  async function kirimAspirasi(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setGagal(null);
    setMemproses(true);
    try {
      const { id_aspirasi } = await kirim<{ id_aspirasi: number }>(
        "POST",
        "/aspirasi",
        new FormData(form),
      );
      // Next.js menyimpan halaman ini di memori, jadi isinya dikosongkan sendiri.
      form.reset();
      setKet("");
      setUrutanKirim((urutan) => urutan + 1);
      router.push(`/siswa/aspirasi/${id_aspirasi}`);
    } catch (error) {
      setGagal(pesanError(error));
    } finally {
      setMemproses(false);
    }
  }

  return (
    <form onSubmit={kirimAspirasi} className="space-y-5">
      <Isian label="Kategori">
        <select name="id_kategori" required defaultValue="" className={KELAS_ISIAN}>
          <option value="" disabled>
            Pilih kategori
          </option>
          {daftarKategori.map((kategori) => (
            <option key={kategori.id_kategori} value={kategori.id_kategori}>
              {kategori.ket_kategori}
            </option>
          ))}
        </select>
      </Isian>

      <Isian label="Ruangan">
        <select name="id_ruangan" required defaultValue="" className={KELAS_ISIAN}>
          <option value="" disabled>
            Pilih ruangan
          </option>
          {daftarGedung.map((gedung) => (
            <optgroup key={gedung.id_gedung} label={gedung.nama}>
              {gedung.ruangan
                .filter((ruangan) => ruangan.nama)
                .map((ruangan) => (
                  <option key={ruangan.id_ruangan} value={ruangan.id_ruangan}>
                    {ruangan.nama}, lantai {ruangan.lantai}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </Isian>

      <Isian label="Keterangan" petunjuk={`${ket.length} dari ${PANJANG_KET} karakter`}>
        <textarea
          name="ket"
          value={ket}
          onChange={(event) => setKet(event.target.value)}
          rows={5}
          maxLength={PANJANG_KET}
          required
          className={KELAS_ISIAN}
        />
      </Isian>

      <PilihFoto key={urutanKirim} />

      <PesanGagal pesan={gagal} />
      <Tombol type="submit" gaya="utama" disabled={memproses} className="w-full">
        {memproses ? "Mengirim..." : "Kirim aspirasi"}
      </Tombol>
    </form>
  );
}
