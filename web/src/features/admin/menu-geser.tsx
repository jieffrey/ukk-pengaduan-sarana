"use client";

import { MenuIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { MenuAdmin } from "./menu-admin";

/** Tombol menu untuk layar kecil, beserta panelnya. Input: identitas admin untuk bagian bawah. */
export function MenuGeser({ akun }: { akun: ReactNode }) {
  const [terbuka, setTerbuka] = useState(false);
  return (
    <Sheet open={terbuka} onOpenChange={setTerbuka}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Buka menu">
          <MenuIcon aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent judul="Menu">
        <div className="flex grow flex-col gap-5.5 px-4 py-5.5">
          <p className="px-3 text-lg font-bold tracking-tight">Pengaduan Sarana</p>
          <MenuAdmin dipilih={() => setTerbuka(false)} />
          <div className="mt-auto">{akun}</div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
