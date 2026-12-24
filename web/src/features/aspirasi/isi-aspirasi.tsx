import { formatTanggalJam } from "@/lib/format";
import type { DetailAspirasi } from "@/lib/tipe";
import { FotoAspirasi } from "./foto-aspirasi";
import { GarisWaktu } from "./garis-waktu";
import { susunLangkah } from "./langkah";

/** Isi laporan, umpan balik, dan garis waktunya di halaman detail siswa. */
export function IsiAspirasi({ aspirasi }: { aspirasi: DetailAspirasi }) {
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <p className="text-sm text-redup">Dikirim {formatTanggalJam(aspirasi.dibuat_pada)}</p>
        <p className="whitespace-pre-line">{aspirasi.ket}</p>
        {aspirasi.ada_foto && <FotoAspirasi id={aspirasi.id_aspirasi} lokasi={aspirasi.lokasi} />}
      </section>

      <section>
        <h2 className="mb-2 text-lg font-bold">Umpan balik</h2>
        {aspirasi.feedback ? (
          <p className="whitespace-pre-line">{aspirasi.feedback}</p>
        ) : (
          <p className="text-redup">Belum ada umpan balik dari petugas.</p>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Progres dan histori</h2>
        <GarisWaktu langkah={susunLangkah(aspirasi, "Menunggu petugas")} />
      </section>
    </div>
  );
}
