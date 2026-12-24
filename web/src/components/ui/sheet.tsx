"use client";

import { Dialog as SheetPrimitive } from "radix-ui";
import type { ReactNode } from "react";
import { DialogClose, DialogOverlay } from "./dialog";

/** Pembungkus menu geser. Cara kerjanya sama dengan Dialog, hanya letaknya di tepi layar. */
export const Sheet = SheetPrimitive.Root;
export const SheetTrigger = SheetPrimitive.Trigger;

/** Panel yang bergeser dari kiri layar. Input: judul untuk pembaca layar dan isi. */
export function SheetContent({ judul, children }: { judul: string; children: ReactNode }) {
  return (
    <SheetPrimitive.Portal>
      <DialogOverlay />
      <SheetPrimitive.Content
        aria-describedby={undefined}
        className="fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85%] flex-col overflow-y-auto border-r bg-background duration-200 data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left"
      >
        <SheetPrimitive.Title className="sr-only">{judul}</SheetPrimitive.Title>
        <DialogClose className="absolute top-3 right-3" />
        {children}
      </SheetPrimitive.Content>
    </SheetPrimitive.Portal>
  );
}
