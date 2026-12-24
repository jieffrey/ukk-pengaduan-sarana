"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { bentrok, kirim, pesanError } from "@/lib/api-browser";
import type { Status } from "@/lib/tipe";

/**
 * Umpan balik dan satu tombol untuk memajukan status ke tahap berikutnya.
 * Beri `key` berisi status, supaya isiannya kosong lagi setelah status berubah.
 */
export function FormTindakan({ id, status }: { id: number; status: Exclude<Status, "Selesai"> }) {
  const router = useRouter();
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const menyelesaikan = status === "Proses";

  async function simpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const feedback = new FormData(event.currentTarget).get("feedback");
    setGagal(null);
    setMemproses(true);
    try {
      await kirim("PATCH", `/aspirasi/${id}/status`, {
        status: menyelesaikan ? "Selesai" : "Proses",
        feedback,
      });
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
    <form onSubmit={simpan} className="space-y-2">
      <Isian label={menyelesaikan ? "Umpan balik (wajib)" : "Umpan balik"}>
        <Textarea
          name="feedback"
          rows={3}
          maxLength={1000}
          required={menyelesaikan}
          placeholder={
            menyelesaikan ? "Contoh: Dua lampu sudah diganti" : "Contoh: Teknisi datang besok pagi"
          }
        />
      </Isian>
      <PesanGagal pesan={gagal} />
      <Button type="submit" disabled={memproses} className="min-h-12 w-full">
        {memproses ? "Menyimpan..." : menyelesaikan ? "Tandai selesai" : "Mulai proses"}
      </Button>
    </form>
  );
}
