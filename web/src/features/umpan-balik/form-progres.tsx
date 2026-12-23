"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian, KELAS_ISIAN } from "@/components/isian";
import { PesanBerhasil, PesanGagal } from "@/components/pesan";
import { Tombol } from "@/components/tombol";
import { bentrok, kirim, pesanError } from "@/lib/api-browser";

/** Form catatan progres. Menambah histori tanpa mengubah status. */
export function FormProgres({ id }: { id: number }) {
  const router = useRouter();
  const [gagal, setGagal] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  async function tambah(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setGagal(null);
    setBerhasil(null);
    setMemproses(true);
    try {
      await kirim("POST", `/aspirasi/${id}/progres`, {
        catatan: new FormData(form).get("catatan"),
      });
      form.reset();
      setBerhasil("Catatan ditambahkan.");
      router.refresh();
    } catch (error) {
      setGagal(pesanError(error));
      // Bentrok berarti admin lain baru saja menyelesaikannya, jadi tampilkan kondisi terbaru.
      if (bentrok(error)) router.refresh();
    } finally {
      setMemproses(false);
    }
  }

  return (
    <form onSubmit={tambah} className="space-y-4">
      <h2 className="text-lg font-bold">Catatan progres</h2>
      <Isian label="Catatan" petunjuk="Tersimpan di histori. Status tidak berubah.">
        <textarea name="catatan" rows={3} maxLength={1000} required className={KELAS_ISIAN} />
      </Isian>
      <PesanGagal pesan={gagal} />
      <PesanBerhasil pesan={berhasil} />
      <Tombol type="submit" disabled={memproses}>
        {memproses ? "Menambahkan..." : "Tambah catatan"}
      </Tombol>
    </form>
  );
}
