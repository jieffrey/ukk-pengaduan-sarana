"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Isian } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { bentrok, kirim, pesanError } from "@/lib/api-browser";
import type { Status } from "@/lib/tipe";

type Props = {
  id: number;
  status: Exclude<Status, "Selesai">;
  /** Menampilkan juga tombol untuk menyelesaikan tanpa lewat Diproses. */
  bisaLangsung?: boolean;
};

/** Umpan balik dan tombol untuk memajukan status. Umpan balik wajib diisi saat menyelesaikan. */
export function FormTindakan({ id, status, bisaLangsung = false }: Props) {
  const router = useRouter();
  const [feedback, setFeedback] = useState("");
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const diproses = status === "Proses";

  async function ubah(tujuan: "Proses" | "Selesai") {
    setGagal(null);
    setMemproses(true);
    try {
      await kirim("PATCH", `/aspirasi/${id}/status`, { status: tujuan, feedback });
      setFeedback("");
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
    <div className="space-y-2">
      <Isian label={diproses ? "Umpan balik (wajib)" : "Umpan balik"}>
        <Textarea
          value={feedback}
          onChange={(event) => setFeedback(event.target.value)}
          rows={3}
          maxLength={1000}
          placeholder={
            diproses ? "Contoh: Dua lampu sudah diganti" : "Contoh: Teknisi datang besok pagi"
          }
        />
      </Isian>
      <PesanGagal pesan={gagal} />
      <Button
        disabled={memproses}
        onClick={() => ubah(diproses ? "Selesai" : "Proses")}
        className="min-h-12 w-full"
      >
        {diproses ? "Tandai selesai" : "Mulai proses"}
      </Button>
      {bisaLangsung && !diproses && (
        <Button
          variant="outline"
          disabled={memproses}
          onClick={() => ubah("Selesai")}
          className="w-full"
        >
          Langsung tandai selesai
        </Button>
      )}
    </div>
  );
}
