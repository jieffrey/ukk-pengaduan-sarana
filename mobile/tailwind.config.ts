import nativewind from "nativewind/preset";
import type { Config } from "tailwindcss";
import { warna } from "./src/lib/warna";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [nativewind],
  // Aplikasi ini hanya punya tema terang. Tanpa "class", NativeWind versi web berhenti dengan error.
  darkMode: "class",
  // Tiap ketebalan Poppins adalah font tersendiri di HP, jadi font-semibold memilih nama font.
  corePlugins: { fontWeight: false },
  theme: {
    colors: { ...warna, transparent: "transparent" },
    fontFamily: {
      sans: "Poppins_400Regular",
      medium: "Poppins_500Medium",
      semibold: "Poppins_600SemiBold",
      bold: "Poppins_700Bold",
    },
    // md untuk tombol dan isian, lg untuk kotak kecil, xl untuk kartu
    borderRadius: { none: "0px", md: "8px", lg: "12px", xl: "18px", full: "9999px" },
    extend: { letterSpacing: { tight: "-0.5px" } },
  },
} satisfies Config;
