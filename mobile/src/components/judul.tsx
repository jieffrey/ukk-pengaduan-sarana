import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Text } from "./ui/text";

/** Judul halaman. */
export function Judul({ className, children }: { className?: string; children: ReactNode }) {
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
