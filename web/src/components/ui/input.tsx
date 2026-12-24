import { cn } from "cn";
import type { ComponentProps } from "react";

/** Kelas tampilan yang sama untuk input, textarea, dan select. */
export const kelasIsian =
  "min-h-11 w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-base placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-60 md:text-sm";

/** Isian teks satu baris. */
export function Input({ className, ...sisa }: ComponentProps<"input">) {
  return <input className={cn(kelasIsian, className)} {...sisa} />;
}
