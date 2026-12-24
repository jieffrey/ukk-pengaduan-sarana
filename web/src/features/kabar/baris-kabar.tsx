import Link from "next/link";
import { PetakRuangan } from "@/components/petak-ruangan";
import { formatTanggalJam, TULISAN_STATUS } from "@/lib/format";
import type { Kabar } from "@/lib/tipe";

function tulisKejadian({ status, status_berubah }: Kabar): string {
  if (!status_berubah) return "Ada catatan baru";
  return status === "Selesai" ? "Sudah selesai" : `Sekarang ${TULISAN_STATUS[status]}`;
}

function IsiKabar({ kabar }: { kabar: Kabar }) {
  return (
    <>
      <PetakRuangan label={kabar.label_ruangan} className="bg-lembut" />
      <span className="min-w-0 grow space-y-0.5">
        <span className="flex items-start justify-between gap-3">
          <strong className="font-semibold wrap-anywhere">
            {kabar.ket_kategori}, {kabar.nama_ruangan ?? kabar.lokasi}
          </strong>
          {kabar.belum_dibaca && (
            <span className="mt-1.5 size-2.25 shrink-0 rounded-full bg-menunggu">
              <span className="sr-only">Baru</span>
            </span>
          )}
        </span>
        <span className="block">
          {tulisKejadian(kabar)}
          {!kabar.milik_sendiri && <span className="text-redup">, laporan yang kamu dukung</span>}
        </span>
        {kabar.catatan && (
          <span className="block whitespace-pre-line text-redup wrap-anywhere">
            {kabar.catatan}
          </span>
        )}
        <span className="block text-[13px] text-redup">{formatTanggalJam(kabar.dibuat_pada)}</span>
      </span>
    </>
  );
}

/** Satu kabar. Kabar dari laporan sendiri membuka progresnya, yang didukung hanya bisa dibaca. */
export function BarisKabar({ kabar }: { kabar: Kabar }) {
  return (
    <li className="border-b md:last:border-0">
      {kabar.milik_sendiri ? (
        <Link
          href={`/siswa/aspirasi/${kabar.id_aspirasi}`}
          className="-mx-2 flex gap-3 rounded-lg px-2 py-3 hover:bg-latar"
        >
          <IsiKabar kabar={kabar} />
        </Link>
      ) : (
        <div className="flex gap-3 py-3">
          <IsiKabar kabar={kabar} />
        </div>
      )}
    </li>
  );
}
