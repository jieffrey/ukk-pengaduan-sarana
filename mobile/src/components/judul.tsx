import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Text } from "./ui/text";

type Props = { className?: string; children: ReactNode };

/** Judul halaman. */
export function Judul({ className, children }: Props) {
  return (
    <Text
      role="heading"
      aria-level={1}
      className={cn("font-semibold text-2xl leading-[30px] tracking-tight", className)}
    >
      {children}
    </Text>
  );
}

/** Judul bagian di dalam halaman. */
export function JudulBagian({ className, children }: Props) {
  return (
    <Text role="heading" aria-level={2} className={cn("font-semibold text-base", className)}>
      {children}
    </Text>
  );
}
