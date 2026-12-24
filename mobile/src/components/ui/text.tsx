import { type ComponentProps, createContext, useContext } from "react";
import { Text as TeksAsli } from "react-native";
import { cn } from "@/lib/utils";

/** Gaya tulisan yang diteruskan dari tombol ke tulisan di dalamnya. */
export const TextClassContext = createContext<string | undefined>(undefined);

/** Tulisan dengan font dan warna aplikasi. Dipakai di semua tempat sebagai pengganti Text bawaan. */
export function Text({ className, ...sisa }: ComponentProps<typeof TeksAsli>) {
  const dariInduk = useContext(TextClassContext);
  return <TeksAsli className={cn("font-sans text-sm text-teks", dariInduk, className)} {...sisa} />;
}
