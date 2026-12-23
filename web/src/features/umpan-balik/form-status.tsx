"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian, KELAS_ISIAN } from "@/components/isian";
import { PesanBerhasil, PesanGagal } from "@/components/pesan";
import { Tombol } from "@/components/tombol";
import { bentrok, kirim, pesanError } from "@/lib/api-browser";
import type { Status } from "@/lib/tipe";

const STATUS_BERIKUTNYA: Record<Status, Status[]> = {
  Menunggu: ["Proses", "Selesai"],
  Proses: ["Selesai"],
  Selesai: [],
};

/** Form ubah status dan umpan balik. Pilihannya hanya status setelah status sekarang. */
export function FormStatus({ id, statusSekarang }: { id: number; statusSekarang: Status }) {
  const router = useRouter();
  const pilihan = STATUS_BERIKUTNYA[statusSekarang];
  const [dipilih, setDipilih] = useState<Status>("Proses");
  const [gagal, setGagal] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  // Setelah status berubah, pilihan lama bisa jadi sudah tidak berlaku.
  const status = pilihan.includes(dipilih) ? dipilih : pilihan[0];

  async function simpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setGagal(null);
    setBerhasil(null);
    setMemproses(true);
    try {
      await kirim("PATCH", `/aspirasi/${id}/status`, {
        status,
        feedback: new FormData(form).get("feedback"),
      });
      form.reset();
      setBerhasil(`Status diubah ke ${status}.`);
      router.refresh();
    } catch (error) {
      setGagal(pesanError(error));
      // Bentrok berarti admin lain baru saja mengubahnya, jadi tampilkan kondisi terbaru.
      if (bentrok(error)) router.refresh();
    } finally {
      setMemproses(false);
    }
  }

  return (
    <form onSubmit={simpan} className="space-y-4">
      <h2 className="text-lg font-bold">Ubah status</h2>
      <fieldset>
        <legend className="mb-1 font-semibold">Status baru</legend>
        {pilihan.map((nama) => (
          <label key={nama} className="flex min-h-11 cursor-pointer items-center gap-2">
            <input
              type="radio"
              name="status"
              value={nama}
              checked={status === nama}
              onChange={() => setDipilih(nama)}
              className="size-4 accent-utama"
            />
            {nama}
          </label>
        ))}
      </fieldset>
      <Isian
        label="Umpan balik"
        petunjuk={
          status === "Selesai"
            ? "Wajib diisi. Setelah Selesai, aspirasi tidak bisa diubah lagi."
            : "Opsional. Bisa dibaca siswa."
        }
      >
        <textarea
          name="feedback"
          rows={3}
          maxLength={1000}
          required={status === "Selesai"}
          className={KELAS_ISIAN}
        />
      </Isian>
      <PesanGagal pesan={gagal} />
      <PesanBerhasil pesan={berhasil} />
      <Tombol type="submit" gaya="utama" disabled={memproses}>
        {memproses ? "Menyimpan..." : "Simpan status"}
      </Tombol>
    </form>
  );
}
