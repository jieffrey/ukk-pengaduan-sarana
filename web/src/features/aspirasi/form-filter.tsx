import Form from "next/form";
import Link from "next/link";
import { Isian } from "@/components/isian";
import { TeksTautan, TombolCari } from "@/components/tanda-memuat";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import type { Kategori, Siswa } from "@/lib/tipe";
import type { NilaiFilter } from "./filter";

type Props = { filter: NilaiFilter; daftarSiswa: Siswa[]; daftarKategori: Kategori[] };

/** Form filter aspirasi. Isinya dikirim lewat alamat halaman, jadi tetap ada saat di-refresh. */
export function FormFilter({ filter, daftarSiswa, daftarKategori }: Props) {
  return (
    <Form action="/admin/aspirasi" className="mb-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Isian label="Tanggal">
          <Input name="tanggal" type="date" defaultValue={filter.tanggal} />
        </Isian>
        <Isian label="Bulan">
          <Input name="bulan" type="month" placeholder="2026-12" defaultValue={filter.bulan} />
        </Isian>
        <Isian label="Siswa">
          <NativeSelect name="nis" defaultValue={filter.nis ?? ""}>
            <option value="">Semua siswa</option>
            {daftarSiswa.map((siswa) => (
              <option key={siswa.nis} value={siswa.nis}>
                {siswa.nama} ({siswa.kelas})
              </option>
            ))}
          </NativeSelect>
        </Isian>
        <Isian label="Kategori">
          <NativeSelect name="id_kategori" defaultValue={filter.id_kategori ?? ""}>
            <option value="">Semua kategori</option>
            {daftarKategori.map((kategori) => (
              <option key={kategori.id_kategori} value={kategori.id_kategori}>
                {kategori.ket_kategori}
              </option>
            ))}
          </NativeSelect>
        </Isian>
        <Isian label="Status">
          <NativeSelect name="status" defaultValue={filter.status ?? ""}>
            <option value="">Semua status</option>
            <option>Menunggu</option>
            <option>Proses</option>
            <option>Selesai</option>
          </NativeSelect>
        </Isian>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <TombolCari teks="Terapkan filter" />
        <Link href="/admin/aspirasi" className={buttonVariants({ variant: "outline" })}>
          <TeksTautan teks="Hapus filter" />
        </Link>
      </div>
    </Form>
  );
}
