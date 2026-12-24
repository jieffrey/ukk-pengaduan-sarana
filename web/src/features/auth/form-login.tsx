"use client";

import { type FormEvent, useState } from "react";
import { Isian } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { SegmenRadio } from "@/components/segmen";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { kirim, pesanError } from "@/lib/api-browser";
import type { Role } from "@/lib/tipe";

const PILIHAN: { nilai: Role; teks: string }[] = [
  { nilai: "siswa", teks: "Siswa" },
  { nilai: "admin", teks: "Admin" },
];

/** Form login. `beranda` berisi halaman tujuan tiap role setelah berhasil masuk. */
export function FormLogin({ beranda }: { beranda: Record<Role, string> }) {
  const [role, setRole] = useState<Role>("siswa");
  const [gagal, setGagal] = useState<string | null>(null);
  const [memproses, setMemproses] = useState(false);

  async function masuk(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const isi = Object.fromEntries(new FormData(event.currentTarget));
    setGagal(null);
    setMemproses(true);
    try {
      await kirim("POST", `/auth/login/${role}`, isi);
      // Halaman dimuat ulang penuh, supaya tidak ada sisa data dari akun sebelumnya.
      window.location.assign(beranda[role]);
    } catch (error) {
      setGagal(pesanError(error));
      setMemproses(false);
    }
  }

  return (
    <form onSubmit={masuk} className="space-y-4">
      <SegmenRadio
        label="Masuk sebagai"
        nama="role"
        daftar={PILIHAN}
        dipilih={role}
        pilih={setRole}
      />
      {role === "siswa" ? (
        <Isian key="nis" label="NIS">
          <Input name="nis" inputMode="numeric" autoComplete="username" maxLength={10} required />
        </Isian>
      ) : (
        <Isian key="username" label="Username">
          <Input
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            maxLength={50}
            required
          />
        </Isian>
      )}
      <Isian label="Password">
        <Input
          name="password"
          type="password"
          autoComplete="current-password"
          maxLength={100}
          required
        />
      </Isian>

      <PesanGagal pesan={gagal} />
      <Button type="submit" disabled={memproses} className="w-full">
        {memproses ? "Memeriksa..." : "Masuk"}
      </Button>
    </form>
  );
}
