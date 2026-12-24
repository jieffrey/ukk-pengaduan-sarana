import { formatAngka, formatBulan, formatTanggal, TULISAN_STATUS } from "@/lib/format";
import type { Laporan } from "@/lib/tipe";

function Rincian({ judul, baris }: { judul: string; baris: { nama: string; jumlah: number }[] }) {
  return (
    <table className="w-full">
      <caption className="mb-1 text-left font-semibold">{judul}</caption>
      <tbody>
        {baris.map(({ nama, jumlah }) => (
          <tr key={nama} className="border-t">
            <th scope="row" className="py-1.5 pr-3 text-left font-normal wrap-anywhere">
              {nama}
            </th>
            <td className="py-1.5 text-right font-semibold">{jumlah}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Isi laporan satu bulan, seukuran kertas A4. Bagian ini yang ikut tercetak. */
export function LembarLaporan({ laporan }: { laporan: Laporan }) {
  const { rata_rata_hari: rataRata, aspirasi } = laporan;
  return (
    <article className="mx-auto w-full max-w-[210mm] space-y-6 rounded-xl border bg-permukaan p-5 sm:p-8 print:max-w-none print:rounded-none print:border-0 print:p-0 print:text-[10pt]">
      <header className="border-b-2 border-teks pb-3">
        <h2 className="text-xl font-bold">Laporan pengaduan sarana sekolah</h2>
        <p>
          {formatBulan(laporan.bulan)}. Dicetak {formatTanggal(new Date().toISOString())}.
        </p>
      </header>

      <p>
        <strong>{laporan.masuk} laporan masuk</strong> dan{" "}
        <strong>{laporan.selesai} diselesaikan</strong> bulan ini.
        {rataRata !== null &&
          ` Dari dikirim sampai selesai rata-rata ${formatAngka(rataRata)} hari.`}
      </p>

      <div className="grid grid-cols-1 items-start gap-8 sm:grid-cols-2 print:grid-cols-2">
        <Rincian
          judul="Status laporan yang masuk"
          baris={laporan.per_status.map(({ status, jumlah }) => ({
            nama: TULISAN_STATUS[status],
            jumlah,
          }))}
        />
        <Rincian
          judul="Kategori"
          baris={laporan.per_kategori.map((baris) => ({
            nama: baris.ket_kategori,
            jumlah: baris.jumlah,
          }))}
        />
      </div>

      <section>
        <h3 className="mb-1 font-semibold">Daftar laporan yang masuk</h3>
        {aspirasi.length === 0 ? (
          <p className="border-t py-3">Tidak ada laporan yang masuk di bulan ini.</p>
        ) : (
          // Di layar sempit tabelnya digeser ke samping. Saat dicetak tabelnya selalu muat. tabIndex
          // membuatnya bisa digeser dengan tombol panah, karena di dalamnya tidak ada tautan.
          <section
            aria-label="Tabel laporan"
            // biome-ignore lint/a11y/noNoninteractiveTabindex: dibutuhkan untuk menggeser lewat keyboard
            tabIndex={0}
            className="overflow-x-auto print:overflow-visible"
          >
            <table className="w-full min-w-150 border-b text-left text-[13px] print:min-w-0 print:text-[9pt]">
              <thead>
                <tr className="border-y border-teks">
                  <th className="w-[13%] py-2 pr-3 font-semibold">Tanggal</th>
                  <th className="w-[18%] py-2 pr-3 font-semibold">Ruangan</th>
                  <th className="py-2 pr-3 font-semibold">Kerusakan</th>
                  <th className="w-[20%] py-2 pr-3 font-semibold">Siswa</th>
                  <th className="w-[12%] py-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {aspirasi.map((baris) => (
                  <tr key={baris.id_aspirasi} className="break-inside-avoid border-t align-top">
                    <td className="py-2 pr-3">{formatTanggal(baris.dibuat_pada)}</td>
                    <td className="py-2 pr-3 wrap-anywhere">
                      {baris.nama_ruangan ?? baris.lokasi}
                    </td>
                    <td className="py-2 pr-3 wrap-anywhere">
                      <strong className="font-semibold">{baris.ket_kategori}.</strong> {baris.ket}
                    </td>
                    <td className="py-2 pr-3 wrap-anywhere">
                      {baris.nama_siswa}, {baris.kelas}
                    </td>
                    <td className="py-2">{TULISAN_STATUS[baris.status]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </section>
    </article>
  );
}
