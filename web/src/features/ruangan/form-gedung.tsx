"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useSementara } from "@/hooks/use-sementara";
import { kirim, pesanError } from "@/lib/api-browser";
import type { Gedung } from "@/lib/tipe";
import { alamatRuangan } from "./letak";

type Props = {
  /** Gedung yang diganti namanya, atau kosong untuk menambah gedung baru. */
  gedung?: Pick<Gedung, "id_gedung" | "nama">;
};

/** Tombol beserta dialognya, untuk menambah gedung atau mengganti nama gedung. */
export function FormGedung({ gedung }: Props) {
  const router = useRouter();
  const [dibuka, setDibuka] = useSementara<"form">();
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);
  const judul = gedung ? "Ganti nama gedung" : "Tambah gedung";

  async function simpan(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isi = Object.fromEntries(new FormData(event.currentTarget));
    setGagal(null);
    setMemproses(true);
    try {
      if (gedung) {
        await kirim("PUT", `/ruangan/gedung/${gedung.id_gedung}`, isi);
        router.refresh();
      } else {
        const { id_gedung } = await kirim<Gedung>("POST", "/ruangan/gedung", isi);
        router.push(alamatRuangan({ id_gedung, lantai: 1, sisi: "bawah" }));
      }
      setDibuka(null);
    } catch (error) {
      setGagal(pesanError(error));
    } finally {
      setMemproses(false);
    }
  }

  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          setGagal(null);
          setDibuka("form");
        }}
      >
        {judul}
      </Button>
      <Dialog open={dibuka !== null} onOpenChange={(terbuka) => !terbuka && setDibuka(null)}>
        <DialogContent judul={judul}>
          <form onSubmit={simpan} className="space-y-4">
            <Isian label="Nama gedung">
              <Input name="nama" defaultValue={gedung?.nama} maxLength={30} required />
            </Isian>
            <PesanGagal pesan={gagal} />
            <div className="flex flex-wrap justify-end gap-3">
              <Button variant="outline" onClick={() => setDibuka(null)}>
                Batal
              </Button>
              <Button type="submit" disabled={memproses}>
                {memproses ? "Menyimpan..." : "Simpan gedung"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
