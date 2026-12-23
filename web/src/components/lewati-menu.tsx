/** Id untuk elemen main, tujuan tautan LewatiMenu. */
export const ID_ISI = "isi";

/** Tautan pertama di halaman, hanya terlihat saat difokus dengan keyboard. */
export function LewatiMenu() {
  return (
    <a
      href={`#${ID_ISI}`}
      className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-md focus:bg-utama focus:px-4 focus:py-3 focus:font-semibold focus:text-permukaan"
    >
      Langsung ke isi halaman
    </a>
  );
}
