import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";
import { Input } from "./input";

/** Isian teks beberapa baris. */
export function Textarea({ className, ...sisa }: ComponentProps<typeof Input>) {
  return (
    <Input
      multiline
      textAlignVertical="top"
      className={cn("min-h-[92px] rounded-lg py-3 leading-6", className)}
      {...sisa}
    />
  );
}
