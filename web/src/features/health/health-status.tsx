"use client";

import { useEffect, useState } from "react";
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
  good: "bg-green-100 text-green-800",
  bad: "bg-red-100 text-red-800",
  neutral: "bg-slate-100 text-slate-700",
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
    <section className="rounded-lg border border-slate-200 bg-white p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Status sistem</h2>
        <button
          type="button"
          onClick={recheck}
          disabled={health === null}
          className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50 disabled:opacity-50"
        >
          Cek lagi
        </button>
      </div>

      <div aria-live="polite">
        {problem && (
          <div className="mt-4 rounded-md border border-red-200 bg-red-50 p-4 text-red-900">
            <p className="font-semibold">{problem.title}</p>
            <p className="mt-1 text-sm">{problem.hint}</p>
          </div>
        )}
        <dl className="mt-4 divide-y divide-slate-100">
          <StatusRow name="Backend" label={health ? BACKEND_LABEL[health.backend] : CHECKING} />
          <StatusRow name="Database" label={health ? DATABASE_LABEL[health.database] : CHECKING} />
        </dl>
      </div>
    </section>
  );
}
