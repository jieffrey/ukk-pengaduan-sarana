/**
 * Semua warna aplikasi. Isinya sama dengan web/src/app/globals.css.
 * tailwind.config.ts membacanya untuk className, sedangkan ikon dan denah memakainya langsung.
 * Akhiran -muda dipakai sebagai latar, dan -teks sebagai tulisan di atas latar itu.
 */
export const warna = {
  latar: "#f6fafd",
  permukaan: "#ffffff",
  lembut: "#e9f1f9",
  teks: "#10243d",
  redup: "#566779",
  garis: "#dee8f2",
  "garis-tombol": "#c6d6e5",
  "garis-isian": "#76899c",

  aksi: "#1259c3",
  "aksi-tekan": "#0d479f",
  "aksi-muda": "#edf5ff",

  tua: "#123a7a",
  "tua-terang": "#2a569e",
  "tua-redup": "#d3e4fb",

  menunggu: "#ffb22e",
  "menunggu-muda": "#fff0d2",
  "menunggu-teks": "#7a4700",
  proses: "#1259c3",
  "proses-muda": "#deebff",
  "proses-teks": "#0d479f",
  "selesai-muda": "#e6f6ec",
  "selesai-teks": "#04603f",
  bahaya: "#dc2626",

  // Denah. Muka atas balok memakai warna status di atas, muka depan dan sampingnya lebih gelap.
  "denah-garis": "#b7c8d8",
  lapangan: "#cfe9d8",
  "aman-depan": "#dce7f2",
  "aman-samping": "#cbd9e7",
  "menunggu-depan": "#e0951a",
  "menunggu-samping": "#bf7c0e",
  "proses-depan": "#0d479f",
  "proses-samping": "#0a3880",
} as const;

/** Bayangan hanya untuk pilihan aktif, lembar bawah, dan menu pil. */
export const bayangan = {
  segmen: "0 1px 3px rgba(27, 26, 58, 0.14)",
  lembar: "0 -10px 30px rgba(27, 26, 58, 0.08)",
  pil: "0 8px 28px rgba(27, 26, 58, 0.16)",
} as const;
