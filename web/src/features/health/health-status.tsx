"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getHealth, type Health } from "./get-health";

type Tone = "good" | "bad" | "neutral";
type Label = { text: string; tone: Tone };

const CHECKING: Label = { text: "Mengecek...", tone: "neutral" };

const BACKEND_LABEL: Record<Health["backend"], Label> = {
  up: { text: "Aktif", tone: "good" },
  down: { text: "Mati", tone: "bad" },
};

const DATABASE_LABEL: Record<Health["database"], Label> = {
  up: { text: "Terhubung", tone: "good" },
  down: { text: "Terputus", tone: "bad" },
  unknown: { text: "Tidak diketahui", tone: "neutral" },
};

const TONE_CLASS: Record<Tone, string> = {
  good: "bg-selesai-muda text-selesai-teks",
  bad: "border border-bahaya bg-permukaan text-bahaya",
  neutral: "bg-latar text-redup",
};

function problemOf(health: Health | null) {
  if (health?.backend === "down") {
    return {
      title: "Backend tidak bisa dihubungi",
      hint: "Pastikan server backend sudah dijalankan, lalu cek lagi.",
    };
  }
  if (health?.database === "down") {
    return {
      title: "Database tidak bisa dihubungi",
      hint: "Backend aktif, tapi gagal terhubung ke PostgreSQL. Pastikan PostgreSQL sudah jalan, lalu cek lagi.",
    };
  }
  return null;
}

function StatusRow({ name, label }: { name: string; label: Label }) {
  return (
    <div className="flex items-center justify-between py-3">
      <dt>{name}</dt>
      <dd className={`rounded-full px-3 py-1 text-sm font-medium ${TONE_CLASS[label.tone]}`}>
        {label.text}
      </dd>
    </div>
  );
}

/** Kartu status backend dan database. Dicek saat tampil dan saat tombol "Cek lagi" ditekan. */
export function HealthStatus() {
  // null berarti masih mengecek.
  const [health, setHealth] = useState<Health | null>(null);
  const problem = problemOf(health);

  useEffect(() => {
    void getHealth().then(setHealth);
  }, []);

  async function recheck() {
    setHealth(null);
    setHealth(await getHealth());
  }

  return (
    <section className="rounded-lg border border-garis bg-permukaan p-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold">Status sistem</h2>
        <Button variant="outline" onClick={recheck} disabled={health === null}>
          Cek lagi
        </Button>
      </div>

      <div aria-live="polite">
        {problem && (
          <div className="mt-4 rounded-md border border-bahaya bg-permukaan p-4 text-bahaya">
            <p className="font-semibold">{problem.title}</p>
            <p className="mt-1 text-sm">{problem.hint}</p>
          </div>
        )}
        <dl className="mt-4 divide-y divide-garis">
          <StatusRow name="Backend" label={health ? BACKEND_LABEL[health.backend] : CHECKING} />
          <StatusRow name="Database" label={health ? DATABASE_LABEL[health.database] : CHECKING} />
        </dl>
      </div>
    </section>
  );
}
