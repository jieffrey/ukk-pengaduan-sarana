import { cn } from "cn";
import type { ComponentProps } from "react";

/** Tabel di dalam kartu. Di layar sempit tabelnya bisa digeser ke samping. */
export function Table({ className, ...sisa }: ComponentProps<"table">) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-background">
      <table className={cn("w-full text-left", className)} {...sisa} />
    </div>
  );
}

/** Baris tabel. relative dipakai supaya satu tautan bisa menutupi seluruh baris. */
export function TableRow({ className, ...sisa }: ComponentProps<"tr">) {
  return <tr className={cn("relative not-last:border-b", className)} {...sisa} />;
}

/** Judul kolom. */
export function TableHead({ className, ...sisa }: ComponentProps<"th">) {
  return (
    <th
      scope="col"
      className={cn(
        "border-b bg-latar px-4 py-3 text-[13px] font-medium text-muted-foreground",
        className,
      )}
      {...sisa}
    />
  );
}

/** Isi sel tabel. */
export function TableCell({ className, ...sisa }: ComponentProps<"td">) {
  return <td className={cn("px-4 py-3.25", className)} {...sisa} />;
}
