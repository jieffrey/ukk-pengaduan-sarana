import Link from "next/link";

type Baris = { label: string; jumlah: number; href: string; warna: string };

/**
 * Grafik batang mendatar dari HTML biasa. Panjang batang dibandingkan dengan jumlah terbesar.
 * Input: judul dan baris berisi label, jumlah, tautan ke datanya, dan kelas warna batang.
 */
export function GrafikBatang({ judul, baris }: { judul: string; baris: Baris[] }) {
  const terbesar = Math.max(1, ...baris.map((satu) => satu.jumlah));

  return (
    <section>
      <h2 className="mb-2 text-lg font-bold">{judul}</h2>
      <ul className="border-y border-garis bg-permukaan py-1">
        {baris.map((satu) => (
          <li key={satu.href}>
            <Link
              href={satu.href}
              className="grid min-h-11 grid-cols-[7rem_minmax(0,1fr)_2.5rem] items-center gap-3 px-3 py-2 hover:bg-utama-muda"
            >
              <span className="break-words">{satu.label}</span>
              <span aria-hidden="true" className="border-l border-garis-tegas">
                <span
                  className={`block h-4 rounded-r ${satu.warna}`}
                  style={{ width: `${(satu.jumlah / terbesar) * 100}%` }}
                />
              </span>
              <span className="text-right font-bold tabular-nums">{satu.jumlah}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
