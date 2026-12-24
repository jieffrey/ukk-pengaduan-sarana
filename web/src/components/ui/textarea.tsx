import { cn } from "cn";
import type { ComponentProps } from "react";
import { kelasIsian } from "./input";

/** Isian teks beberapa baris. */
export function Textarea({ className, ...sisa }: ComponentProps<"textarea">) {
  return <textarea className={cn(kelasIsian, "block", className)} {...sisa} />;
}
