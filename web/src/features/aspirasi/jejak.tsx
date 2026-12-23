import { formatTanggalJam } from "@/lib/format";
import type { Histori, Status } from "@/lib/tipe";

const LANGKAH: Status[] = ["Menunggu", "Proses", "Selesai"];

const WARNA: Record<Status, string> = {
  Menunggu: "text-menunggu",
  Proses: "text-proses",
  Selesai: "text-selesai",
};

/** Jejak versi ringkas untuk daftar: tiga titik dan nama status sekarang. */
export function JejakRingkas({ status }: { status: Status }) {
  const sekarang = LANGKAH.indexOf(status);
  return (
    <span className={`inline-flex items-center gap-2 whitespace-nowrap ${WARNA[status]}`}>
      <span aria-hidden="true" className="flex items-center">
        {LANGKAH.map((langkah, urutan) => (
          <span key={langkah} className="flex items-center">
            {urutan > 0 && (
              <span className={`h-0.5 w-3 ${urutan <= sekarang ? "bg-current" : "bg-garis"}`} />
            )}
            <span
              className={`size-2.5 rounded-full border-2 ${
                urutan <= sekarang ? "border-current bg-current" : "border-garis-tegas"
              }`}
            />
          </span>
        ))}
      </span>
      <span className="font-semibold">{status}</span>
    </span>
  );
}

function keteranganKosong(urutan: number, sekarang: number): string {
  return urutan < sekarang ? "Dilewati, langsung diselesaikan" : "Belum sampai tahap ini";
}

/**
 * Jejak versi lengkap untuk halaman detail: tiap langkah beserta waktu dan catatannya.
 * Input: histori yang diurutkan dari paling lama.
 */
export function JejakLengkap({ histori }: { histori: Histori[] }) {
  const statusTerakhir = histori.at(-1)?.status ?? "Menunggu";
  const sekarang = LANGKAH.indexOf(statusTerakhir);

  return (
    <ol>
      {LANGKAH.map((langkah, urutan) => {
        const catatanLangkah = histori.filter((baris) => baris.status === langkah);
        const tercapai = catatanLangkah.length > 0;
        const terakhir = urutan === LANGKAH.length - 1;
        return (
          <li key={langkah} className="relative flex gap-4 pb-6 last:pb-0">
            {!terakhir && (
              <span
                aria-hidden="true"
                className={`absolute top-6 bottom-0 left-[9px] w-0.5 ${
                  urutan < sekarang ? "bg-utama" : "bg-garis"
                }`}
              />
            )}
            <span
              aria-hidden="true"
              className={`mt-0.5 size-5 shrink-0 rounded-full border-2 ${
                tercapai ? "border-utama bg-utama" : "border-garis-tegas bg-permukaan"
              }`}
            />
            <div className="min-w-0 grow">
              <p
                className={tercapai ? `font-bold ${WARNA[langkah]}` : "text-redup"}
                aria-current={urutan === sekarang ? "step" : undefined}
              >
                {langkah}
              </p>
              {tercapai ? (
                <ul className="mt-1 space-y-3">
                  {catatanLangkah.map((baris) => (
                    <li key={baris.id_histori}>
                      <p className="text-sm text-redup">
                        {formatTanggalJam(baris.dibuat_pada)}
                        {baris.nama_admin && `, oleh ${baris.nama_admin}`}
                      </p>
                      {baris.catatan && (
                        <p className="whitespace-pre-line break-words">{baris.catatan}</p>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-redup">{keteranganKosong(urutan, sekarang)}</p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
