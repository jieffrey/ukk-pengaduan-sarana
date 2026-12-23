"use client";

import { type FormEvent, useState } from "react";
import { IsianTeks } from "@/components/isian";
import { PesanGagal } from "@/components/pesan";
import { Tombol } from "@/components/tombol";
import { kirim, pesanError } from "@/lib/api-browser";
import type { Role } from "@/lib/tipe";

const PILIHAN: { role: Role; nama: string }[] = [
  { role: "siswa", nama: "Siswa" },
  { role: "admin", nama: "Admin" },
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
    <form onSubmit={masuk} className="space-y-5">
      <fieldset>
        <legend className="mb-1 font-semibold">Masuk sebagai</legend>
        <div className="grid grid-cols-2 gap-2">
          {PILIHAN.map((pilihan) => (
            <label
              key={pilihan.role}
              className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border border-garis-tegas px-3 has-checked:border-utama has-checked:bg-utama-muda has-checked:font-semibold"
            >
              <input
                type="radio"
                name="role"
                value={pilihan.role}
                checked={role === pilihan.role}
                onChange={() => setRole(pilihan.role)}
                className="size-4 accent-utama"
              />
              {pilihan.nama}
            </label>
          ))}
        </div>
      </fieldset>

      {role === "siswa" ? (
        <IsianTeks
          key="nis"
          label="NIS"
          name="nis"
          inputMode="numeric"
          autoComplete="username"
          maxLength={10}
          required
        />
      ) : (
        <IsianTeks
          key="username"
          label="Username"
          name="username"
          autoComplete="username"
          autoCapitalize="none"
          maxLength={50}
          required
        />
      )}
      <IsianTeks
        label="Password"
        name="password"
        type="password"
        autoComplete="current-password"
        maxLength={100}
        required
      />

      <PesanGagal pesan={gagal} />
      <Tombol type="submit" gaya="utama" disabled={memproses} className="w-full">
        {memproses ? "Memeriksa..." : "Masuk"}
      </Tombol>
    </form>
  );
}
