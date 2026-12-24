import type { ComponentProps } from "react";
import { TextInput } from "react-native";
import { cn } from "@/lib/utils";
import { warna } from "@/lib/warna";

/** Isian teks satu baris. Ukuran tulisannya 16 supaya iOS tidak memperbesar layar saat difokus. */
export function Input({ className, ...sisa }: ComponentProps<typeof TextInput>) {
  return (
    <TextInput
      placeholderTextColor={warna.redup}
      className={cn(
        "min-h-[48px] rounded-md border border-garis-isian bg-permukaan px-3 font-sans text-base leading-5 text-teks",
        className,
      )}
      {...sisa}
    />
  );
}
