"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { KonfirmasiHapus } from "@/components/konfirmasi-hapus";
import { PesanBerhasil, PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useSementara } from "@/hooks/use-sementara";
import { kirim, pesanError } from "@/lib/api-browser";
import { type Letak, NAMA_SISI } from "./letak";

/** Nama yang lebih panjang dari ini tidak muat ditulis di denah, jadi perlu nama singkat. */
const PANJANG_LABEL = 10;

type Tambah = (path: string, isi: object, pesan: string) => Promise<boolean>;
type PropsIsian = { tambah: Tambah; memproses: boolean };

function KelasBernomor({ tambah, memproses, mulai }: PropsIsian & { mulai: number }) {
  const [dari, setDari] = useState(mulai);
  const [sampai, setSampai] = useState(mulai);
  const jumlah = sampai - dari + 1;

  async function simpan(event: FormEvent) {
    event.preventDefault();
    if (await tambah("/ruangan/kelas", { dari, sampai }, `${jumlah} ruang ditambahkan.`)) {
      setDari(sampai + 1);
      setSampai(sampai + 1);
    }
  }

  return (
    <form onSubmit={simpan} className="space-y-3">
      <fieldset>
        <legend className="mb-1.5 font-semibold">Kelas bernomor</legend>
        <div className="grid grid-cols-2 gap-2.5">
          <Isian label="Dari">
            <Input
              type="number"
              min={1}
              max={999}
              required
              value={dari || ""}
              onChange={(event) => setDari(event.target.valueAsNumber)}
            />
          </Isian>
          <Isian label="Sampai">
            <Input
              type="number"
              min={dari || 1}
              max={999}
              required
              value={sampai || ""}
              onChange={(event) => setSampai(event.target.valueAsNumber)}
            />
          </Isian>
        </div>
      </fieldset>
      <Button type="submit" disabled={memproses} className="w-full">
        {jumlah >= 1 ? `Tambah ${jumlah} ruang` : "Tambah ruang"}
      </Button>
    </form>
  );
}

function RuangBernama({ tambah, memproses, luar }: PropsIsian & { luar: boolean }) {
  const [nama, setNama] = useState("");

  async function simpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const { label, datar } = Object.fromEntries(new FormData(event.currentTarget));
    const isi = { nama, label, datar: datar === "ya" };
    if (await tambah("/ruangan", isi, `${nama} ditambahkan.`)) setNama("");
  }

  return (
    <form onSubmit={simpan} className="space-y-3">
      <Isian label="Ruang bernama">
        <Input
          value={nama}
          onChange={(event) => setNama(event.target.value)}
          placeholder={luar ? "Contoh: Musholla" : "Contoh: Lab RPL"}
          maxLength={30}
          required
        />
      </Isian>
      {nama.trim().length > PANJANG_LABEL && (
        <Isian label="Nama singkat" petunjuk="Ditulis di denah. Maksimal 10 huruf.">
          <Input name="label" maxLength={PANJANG_LABEL} required />
        </Isian>
      )}
      {luar && (
        <label className="flex min-h-11 cursor-pointer items-center gap-2">
          <input type="checkbox" name="datar" value="ya" className="size-4 accent-aksi" />
          Tempat terbuka, misalnya parkiran
        </label>
      )}
      <Button type="submit" variant="outline" disabled={memproses} className="w-full">
        Tambah ruang
      </Button>
    </form>
  );
}

type Props = {
  letak: Letak;
  /** Nomor kelas yang belum dipakai, untuk mengisi form kelas bernomor. */
  nomorBaru: number;
  kosong: boolean;
};

/**
 * Panel untuk menambah isi satu sisi gedung.
 * Beri `key` berisi letaknya, supaya isian dan pesannya kosong lagi setelah pindah sisi.
 */
export function FormIsiSisi({ letak, nomorBaru, kosong }: Props) {
  const router = useRouter();
  const [gagal, setGagal] = useState<string | null>(null);
  const [berhasil, setBerhasil] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const [dibuka, setDibuka] = useSementara<"kosongkan">();
  const { id_gedung, lantai, sisi } = letak;
  const namaSisi = NAMA_SISI[sisi].toLowerCase();
  const keliling = sisi !== "tengah" && sisi !== "luar";

  // Dipakai semua tombol tambah di panel ini. Hasilnya true kalau tersimpan.
  const tambah: Tambah = async (path, isi, pesan) => {
    setGagal(null);
    setBerhasil(null);
    setMemproses(true);
    try {
      await kirim("POST", path, { ...letak, ...isi });
      setBerhasil(pesan);
      router.refresh();
      return true;
    } catch (error) {
      setGagal(pesanError(error));
      return false;
    } finally {
      setMemproses(false);
    }
  };

  return (
    <>
      <h2 className="text-lg font-semibold">
        Isi {namaSisi}
        {keliling && `, lantai ${lantai}`}
      </h2>
      {keliling && (
        <>
          <KelasBernomor tambah={tambah} memproses={memproses} mulai={nomorBaru} />
          <hr />
        </>
      )}
      <RuangBernama tambah={tambah} memproses={memproses} luar={sisi === "luar"} />
      {keliling && (
        <Button
          variant="outline"
          disabled={memproses}
          onClick={() => tambah("/ruangan/lorong", {}, "Lorong ditambahkan.")}
        >
          Tambah lorong
        </Button>
      )}
      <PesanGagal pesan={gagal} />
      <PesanBerhasil pesan={berhasil} />
      {!kosong && (
        <Button variant="destructive" className="mt-auto" onClick={() => setDibuka("kosongkan")}>
          Kosongkan {keliling ? "sisi" : "bagian"} ini
        </Button>
      )}
      {dibuka && (
        <KonfirmasiHapus
          nama={`semua isi ${namaSisi}`}
          path={`/ruangan/sisi?id_gedung=${id_gedung}&lantai=${lantai}&sisi=${sisi}`}
          tutup={() => setDibuka(null)}
          selesai={() => {
            setDibuka(null);
            setGagal(null);
            setBerhasil(`${NAMA_SISI[sisi]} sudah kosong.`);
            router.refresh();
          }}
        />
      )}
    </>
  );
}
