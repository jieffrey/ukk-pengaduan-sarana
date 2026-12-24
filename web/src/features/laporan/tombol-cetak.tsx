"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Membuka dialog cetak browser. Yang tercetak diatur lewat kelas print: di tiap bagian halaman. */
export function TombolCetak() {
  return (
    <Button onClick={() => window.print()}>
      <Printer aria-hidden="true" />
      Cetak
    </Button>
  );
}
