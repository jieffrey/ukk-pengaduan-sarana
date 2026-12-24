"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { PesanBerhasil, PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useSementara } from "@/hooks/use-sementara";
import { bentrok, kirim, pesanError } from "@/lib/api-browser";
import type { Aspirasi } from "@/lib/tipe";

type PropsForm = { aspirasi: Aspirasi; selesai: (ucapan: string) => void };

function FormPenilaian({ aspirasi, selesai }: PropsForm) {
  const router = useRouter();
  const [masihRusak, setMasihRusak] = useState(false);
  const [alasan, setAlasan] = useState("");
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  async function nilai(isi: { beres: boolean; alasan?: string }) {
    setGagal(null);
    setMemproses(true);
    try {
      await kirim("POST", `/aspirasi/${aspirasi.id_aspirasi}/penilaian`, isi);
      selesai(
        isi.beres
          ? "Makasih, penilaianmu tersimpan."
          : "Laporanmu dibuka lagi dan kembali menunggu petugas.",
      );
      router.refresh();
    } catch (error) {
      setGagal(pesanError(error));
      // Bentrok berarti laporan ini sudah dinilai, misalnya dari HP. Tampilkan kondisi terbaru.
      if (bentrok(error)) router.refresh();
    } finally {
      setMemproses(false);
    }
  }

  function kirimAlasan(event: FormEvent) {
    event.preventDefault();
    nilai({ beres: false, alasan });
  }

  return (
    <section
      aria-label="Penilaian"
      className="space-y-2.5 rounded-xl border bg-permukaan px-4 py-3.5"
    >
      <p className="wrap-anywhere">
        <strong className="font-semibold">
          Laporan {aspirasi.ket_kategori} di {aspirasi.nama_ruangan ?? aspirasi.lokasi} sudah
          selesai.
        </strong>{" "}
        Beneran beres?
      </p>
      {masihRusak ? (
        <form onSubmit={kirimAlasan} className="space-y-2.5">
          <Isian label="Apa yang masih rusak?">
            <Textarea
              value={alasan}
              onChange={(event) => setAlasan(event.target.value)}
              rows={3}
              maxLength={500}
              required
              autoFocus
              className="text-base"
            />
          </Isian>
          <div className="grid grid-cols-2 gap-2">
            <Button type="submit" disabled={memproses}>
              Kirim
            </Button>
            <Button variant="outline" onClick={() => setMasihRusak(false)}>
              Batal
            </Button>
          </div>
        </form>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <Button disabled={memproses} onClick={() => nilai({ beres: true })}>
            Sudah beres
          </Button>
          <Button
            variant="outline"
            disabled={memproses}
            onClick={() => setMasihRusak(true)}
            className="font-semibold"
          >
            Masih rusak
          </Button>
        </div>
      )}
      <PesanGagal pesan={gagal} />
    </section>
  );
}

/**
 * Kartu untuk menilai laporan yang sudah selesai. Input: aspirasinya, atau null kalau tidak ada.
 * Ucapan setelah menilai tetap tampil walaupun kartunya sudah hilang.
 */
export function Penilaian({ aspirasi }: { aspirasi: Aspirasi | null }) {
  const [ucapan, setUcapan] = useSementara<string>();
  if (!ucapan && !aspirasi) return null;
  return (
    <div className="space-y-2.5">
      {ucapan && <PesanBerhasil pesan={ucapan} />}
      {aspirasi && (
        <FormPenilaian key={aspirasi.id_aspirasi} aspirasi={aspirasi} selesai={setUcapan} />
      )}
    </div>
  );
}
