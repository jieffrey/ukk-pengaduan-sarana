import Link from "next/link";
import { LabelStatus } from "@/components/label-status";
import { FotoAspirasi } from "@/features/aspirasi/foto-aspirasi";
import { LaporanBerulang } from "@/features/aspirasi/laporan-berulang";
import { FormTindakan } from "@/features/umpan-balik/form-tindakan";
import { ambil } from "@/lib/api-server";
import { hariLalu } from "@/lib/format";
import type { DaftarAspirasi, DetailAspirasi, RuanganDenah, Status } from "@/lib/tipe";

async function ambilLaporanAktif(idRuangan: number): Promise<DetailAspirasi[]> {
  const ambilStatus = (status: Status) =>
    ambil<DaftarAspirasi>(`/aspirasi?id_ruangan=${idRuangan}&status=${status}&per_halaman=100`);
  const [menunggu, proses] = await Promise.all([ambilStatus("Menunggu"), ambilStatus("Proses")]);
  // Jumlah laporan yang berulang hanya ada di detailnya.
  const detail = await Promise.all(
    [...menunggu.data, ...proses.data].map(({ id_aspirasi }) =>
      ambil<{ data: DetailAspirasi }>(`/aspirasi/${id_aspirasi}`),
    ),
  );
  return detail.map(({ data }) => data);
}

function Laporan({ aspirasi, sendirian }: { aspirasi: DetailAspirasi; sendirian: boolean }) {
  const { id_aspirasi: id, status, jumlah_dukungan: dukungan } = aspirasi;
  if (status === "Selesai") return null;
  return (
    <article className="flex grow flex-col gap-3.5 border-t pt-4 first-of-type:border-0 first-of-type:pt-0">
      {aspirasi.ada_foto && (
        <FotoAspirasi id={id} lokasi={aspirasi.lokasi} className="h-37.5 rounded-lg" />
      )}
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 text-base font-medium whitespace-pre-line wrap-anywhere">
          {aspirasi.ket}
        </h3>
        {!sendirian && <LabelStatus status={status} />}
      </div>
      <p className="text-redup">
        {aspirasi.nama_siswa}, {aspirasi.kelas}. Dikirim {hariLalu(aspirasi.dibuat_pada)}.
        {dukungan > 0 && (
          <>
            <br />
            <strong className="font-semibold text-teks">{dukungan} siswa lain</strong> mengalami hal
            yang sama.
          </>
        )}
      </p>
      <LaporanBerulang aspirasi={aspirasi} />
      {aspirasi.feedback && (
        <p className="rounded-lg bg-lembut px-3.5 py-2.5 whitespace-pre-line wrap-anywhere">
          {aspirasi.feedback}
        </p>
      )}
      <Link
        href={`/admin/aspirasi/${id}`}
        className="self-start font-medium text-aksi underline underline-offset-4"
      >
        Lihat detail
      </Link>
      <div className="mt-auto pt-2">
        <FormTindakan id={id} status={status} />
      </div>
    </article>
  );
}

/** Isi panel kanan: semua laporan aktif di ruangan yang dipilih. */
export async function PanelRuangan({ ruangan }: { ruangan: RuanganDenah }) {
  const laporan = ruangan.status ? await ambilLaporanAktif(ruangan.id_ruangan) : [];
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <h2 className="max-w-full text-[22px] leading-tight font-bold tracking-tight wrap-anywhere">
          {ruangan.nama}
        </h2>
        {ruangan.status && <LabelStatus status={ruangan.status} />}
      </div>
      {laporan.length === 0 ? (
        <p className="text-redup">Tidak ada laporan aktif di ruangan ini.</p>
      ) : (
        laporan.map((aspirasi) => (
          <Laporan
            key={aspirasi.id_aspirasi}
            aspirasi={aspirasi}
            sendirian={laporan.length === 1}
          />
        ))
      )}
    </>
  );
}
