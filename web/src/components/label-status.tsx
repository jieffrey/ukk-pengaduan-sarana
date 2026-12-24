import { cn } from "cn";
import { TULISAN_STATUS } from "@/lib/format";
import type { Status } from "@/lib/tipe";

const WARNA: Record<Status, string> = {
  Menunggu: "bg-menunggu-muda text-menunggu-teks",
  Proses: "bg-proses-muda text-proses-teks",
  Selesai: "bg-selesai-muda text-selesai-teks",
};

/** Label status berbentuk pil. Statusnya selalu tertulis, jadi tidak bergantung pada warna. */
export function LabelStatus({ status }: { status: Status }) {
  return (
    <span
      className={cn(
        "inline-block shrink-0 rounded-full px-3 py-1 text-[13px] leading-5 font-semibold whitespace-nowrap",
        WARNA[status],
      )}
    >
      {TULISAN_STATUS[status]}
    </span>
  );
}
