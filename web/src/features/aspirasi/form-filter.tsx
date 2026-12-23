import Form from "next/form";
import Link from "next/link";
import { Isian, IsianTeks, KELAS_ISIAN } from "@/components/isian";
import { TeksTautan, TombolCari } from "@/components/tanda-memuat";
import { kelasTombol } from "@/components/tombol";
import type { Kategori, Siswa } from "@/lib/tipe";
import type { NilaiFilter } from "./filter";

type Props = { filter: NilaiFilter; daftarSiswa: Siswa[]; daftarKategori: Kategori[] };

/** Form filter aspirasi. Isinya dikirim lewat alamat halaman, jadi tetap ada saat di-refresh. */
export function FormFilter({ filter, daftarSiswa, daftarKategori }: Props) {
  return (
    <Form action="/admin/aspirasi" className="mb-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <IsianTeks label="Tanggal" name="tanggal" type="date" defaultValue={filter.tanggal} />
        <IsianTeks
          label="Bulan"
          name="bulan"
          type="month"
          placeholder="2026-12"
          defaultValue={filter.bulan}
        />
        <Isian label="Siswa">
          <select name="nis" defaultValue={filter.nis ?? ""} className={KELAS_ISIAN}>
            <option value="">Semua siswa</option>
            {daftarSiswa.map((siswa) => (
              <option key={siswa.nis} value={siswa.nis}>
                {siswa.nama} ({siswa.kelas})
              </option>
            ))}
          </select>
        </Isian>
        <Isian label="Kategori">
          <select
            name="id_kategori"
            defaultValue={filter.id_kategori ?? ""}
            className={KELAS_ISIAN}
          >
            <option value="">Semua kategori</option>
            {daftarKategori.map((kategori) => (
              <option key={kategori.id_kategori} value={kategori.id_kategori}>
                {kategori.ket_kategori}
              </option>
            ))}
          </select>
        </Isian>
        <Isian label="Status">
          <select name="status" defaultValue={filter.status ?? ""} className={KELAS_ISIAN}>
            <option value="">Semua status</option>
            <option>Menunggu</option>
            <option>Proses</option>
            <option>Selesai</option>
          </select>
        </Isian>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <TombolCari teks="Terapkan filter" gaya="utama" />
        <Link href="/admin/aspirasi" className={kelasTombol("biasa")}>
          <TeksTautan teks="Hapus filter" />
        </Link>
      </div>
    </Form>
  );
}
