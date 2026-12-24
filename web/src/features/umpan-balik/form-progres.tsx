"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { PesanBerhasil, PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { bentrok, kirim, pesanError } from "@/lib/api-browser";

/** Form catatan progres. Menambah histori tanpa mengubah status. */
export function FormProgres({ id }: { id: number }) {
  const router = useRouter();
  const [catatan, setCatatan] = useState("");
  const [gagal, setGagal] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  async function tambah(event: FormEvent) {
    event.preventDefault();
    setGagal(null);
    setBerhasil(null);
    setMemproses(true);
    try {
      await kirim("POST", `/aspirasi/${id}/progres`, { catatan });
      setCatatan("");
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
    <form onSubmit={tambah} className="space-y-2">
      <Isian label="Catatan progres" petunjuk="Bisa dibaca siswa. Status tidak berubah.">
        <Textarea
          value={catatan}
          onChange={(event) => setCatatan(event.target.value)}
          rows={3}
          maxLength={1000}
          required
          placeholder="Contoh: Remote pengganti sudah dipesan"
        />
      </Isian>
      <PesanGagal pesan={gagal} />
      <PesanBerhasil pesan={berhasil} />
      <Button variant="outline" type="submit" disabled={memproses} className="w-full">
        {memproses ? "Menambahkan..." : "Tambah catatan"}
      </Button>
    </form>
  );
}
