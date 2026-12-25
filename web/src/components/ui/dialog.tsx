"use client";

import { XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";
import { type ComponentProps, type ReactNode, useRef } from "react";
import { Button } from "./button";

/** Pembungkus dialog. Fokus keyboard tertahan di dalamnya, dan Esc menutupnya. */
export const Dialog = DialogPrimitive.Root;

/** Latar gelap di belakang dialog dan menu geser. */
export function DialogOverlay() {
  return (
    <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-foreground/45 duration-150 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0" />
  );
}

/** Tombol silang untuk menutup dialog atau menu geser. */
export function DialogClose(props: ComponentProps<typeof DialogPrimitive.Close>) {
  return (
    <DialogPrimitive.Close asChild {...props}>
      <Button variant="ghost" size="icon" aria-label="Tutup">
        <XIcon aria-hidden="true" />
      </Button>
    </DialogPrimitive.Close>
  );
}

/**
 * Kotak dialog di tengah layar. Setelah ditutup, fokus kembali ke tombol yang membukanya.
 * Input: judul dan isi.
 */
export function DialogContent({ judul, children }: { judul: string; children: ReactNode }) {
  // Radix hanya mengembalikan fokus ke DialogTrigger, sedangkan dialog di sini dibuka lewat state.
  const pembuka = useRef<Element | null>(null);
  return (
    <DialogPrimitive.Portal>
      <DialogOverlay />
      <DialogPrimitive.Content
        aria-describedby={undefined}
        onOpenAutoFocus={() => {
          pembuka.current = document.activeElement;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (pembuka.current instanceof HTMLElement) pembuka.current.focus();
        }}
        className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-xl border bg-background p-5 duration-150 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0"
      >
        <div className="mb-3 flex items-center justify-between gap-3">
          <DialogPrimitive.Title className="min-w-0 text-lg font-semibold wrap-anywhere">
            {judul}
          </DialogPrimitive.Title>
          <DialogClose className="-mr-2" />
        </div>
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
