const DAFTAR = [
  { teks: "Menunggu", warna: "border-menunggu bg-menunggu" },
  { teks: "Diproses", warna: "border-proses bg-proses" },
  { teks: "Aman", warna: "border-denah-garis bg-permukaan" },
];

/** Arti warna di denah. */
export function KeteranganWarna() {
  return (
    <ul className="flex flex-wrap gap-x-4.5 gap-y-1.5 text-[13px] font-medium">
      {DAFTAR.map(({ teks, warna }) => (
        <li key={teks} className="flex items-center gap-2">
          <span aria-hidden="true" className={`size-3.25 rounded-[4px] border ${warna}`} />
          {teks}
        </li>
      ))}
    </ul>
  );
}
