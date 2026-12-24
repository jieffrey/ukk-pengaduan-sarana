import { LabelStatus } from "@/components/label-status";
import { Bab } from "./bab";
import { BabPenilaian } from "./bab-penilaian";

/** Perjalanan satu laporan dalam tiga bab. Warna bidangnya mengikuti status laporan. */
export function Perjalanan() {
  return (
    <div id="cara-kerja">
      <h2 className="sr-only">Perjalanan satu laporan</h2>
      <Bab
        judul="Kamu lapor Ruang 22."
        bidang="bg-menunggu"
        alas="fill-menunggu-muda"
        status="Menunggu"
        namaDenah="Denah lantai 3. Ruang 22 kuning karena menunggu petugas."
      >
        <p>Lampu di atas papan tulis mati. Kamu foto, tulis keterangannya, lalu kirim.</p>
        <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 font-medium">
          <LabelStatus status="Menunggu" />
          Ruangannya jadi kuning.
        </p>
      </Bab>
      <Bab
        judul="Petugas menanganinya."
        bidang="bg-aksi text-permukaan"
        alas="fill-aksi-tekan"
        status="Proses"
        namaDenah="Denah lantai 3. Ruang 22 biru karena sedang diproses."
      >
        <p>Ruangannya jadi biru, dan catatan petugas masuk ke Kabar di akunmu.</p>
        <figure className="mt-5 rounded-xl bg-permukaan px-4 py-3.5 text-teks">
          <figcaption className="flex items-center justify-between gap-3 text-sm text-redup">
            Catatan petugas
            <LabelStatus status="Proses" />
          </figcaption>
          <blockquote className="mt-1.5 font-semibold">Teknisi datang besok pagi.</blockquote>
        </figure>
      </Bab>
      <BabPenilaian />
    </div>
  );
}
