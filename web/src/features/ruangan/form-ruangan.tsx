"use client";

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { KonfirmasiHapus } from "@/components/konfirmasi-hapus";
import { PesanBerhasil, PesanGagal } from "@/components/pesan";
import { TautanKembali } from "@/components/tautan-kembali";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSementara } from "@/hooks/use-sementara";
import { kirim, pesanError } from "@/lib/api-browser";
import type { Ruangan } from "@/lib/tipe";
import { alamatRuangan, type Letak, NAMA_SISI } from "./letak";

type Props = { ruangan: Ruangan; letak: Letak /** Jumlah petak di sisi itu. */; jumlah: number };

/**
 * Panel untuk mengganti nama, menggeser, dan menghapus satu ruangan atau lorong.
 * Beri `key` berisi id ruangan, supaya isiannya ikut berganti.
 */
export function FormRuangan({ ruangan, letak, jumlah }: Props) {
  const router = useRouter();
  const [gagal, setGagal] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [dibuka, setDibuka] = useSementara<"hapus">();
  const { id_ruangan: id, nama, label, urutan } = ruangan;
  const alamatSisi = alamatRuangan(letak);
  const tegak = letak.sisi === "kiri" || letak.sisi === "kanan";

  async function ubah(method: "PUT" | "PATCH", path: string, isi: object, pesan: string | null) {
    setGagal(null);
    setBerhasil(null);
    setMemproses(true);
    try {
      await kirim(method, path, isi);
      setBerhasil(pesan);
      router.refresh();
    } catch (error) {
      setGagal(pesanError(error));
    } finally {
      setMemproses(false);
    }
  }

  function simpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isi = Object.fromEntries(new FormData(event.currentTarget));
    ubah("PUT", `/ruangan/${id}`, isi, "Nama disimpan.");
  }

  const geser = (arah: -1 | 1) => ubah("PATCH", `/ruangan/${id}/urutan`, { geser: arah }, null);

  return (
    <>
      <div>
        {letak.sisi !== "tengah" && (
          <TautanKembali href={alamatSisi} teks={NAMA_SISI[letak.sisi]} />
        )}
        <h2 className="text-lg font-semibold wrap-anywhere">{nama ?? "Lorong"}</h2>
      </div>
      <form onSubmit={simpan} className="space-y-3">
        <Isian
          label="Nama"
          petunjuk={nama === null ? "Isi nama kalau lorong ini mau dijadikan ruangan." : undefined}
        >
          <Input name="nama" defaultValue={nama ?? ""} maxLength={30} required />
        </Isian>
        <Isian label="Nama singkat" petunjuk="Ditulis di denah. Maksimal 10 huruf.">
          <Input name="label" defaultValue={label ?? ""} maxLength={10} />
        </Isian>
        <Button type="submit" disabled={memproses} className="w-full">
          Simpan nama
        </Button>
      </form>
      {letak.sisi !== "tengah" && jumlah > 1 && (
        <div className="grid grid-cols-2 gap-2.5 border-t pt-4">
          <Button
            variant="outline"
            disabled={memproses || urutan === 1}
            onClick={() => geser(-1)}
            aria-label={tegak ? "Geser ke atas" : "Geser ke kiri"}
          >
            {tegak ? <ArrowUp aria-hidden="true" /> : <ArrowLeft aria-hidden="true" />}
            Geser
          </Button>
          <Button
            variant="outline"
            disabled={memproses || urutan === jumlah}
            onClick={() => geser(1)}
            aria-label={tegak ? "Geser ke bawah" : "Geser ke kanan"}
          >
            Geser
            {tegak ? <ArrowDown aria-hidden="true" /> : <ArrowRight aria-hidden="true" />}
          </Button>
        </div>
      )}
      <PesanGagal pesan={gagal} />
      <PesanBerhasil pesan={berhasil} />
      <Button variant="destructive" className="mt-auto" onClick={() => setDibuka("hapus")}>
        Hapus {nama === null ? "lorong" : "ruangan"}
      </Button>
      {dibuka && (
        <KonfirmasiHapus
          nama={nama ?? "lorong ini"}
          path={`/ruangan/${id}`}
          tutup={() => setDibuka(null)}
          selesai={() => {
            setDibuka(null);
            router.replace(alamatSisi, { scroll: false });
          }}
        />
      )}
    </>
  );
}
