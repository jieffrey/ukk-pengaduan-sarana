import { ChevronDown } from "lucide-react";

const DAFTAR = [
  {
    tanya: "Nama saya kelihatan siswa lain?",
    jawab:
      "Tidak. Siswa lain hanya melihat ruangan, kategori, keterangan, dan statusnya, sedangkan nama, kelas, NIS, dan fotomu hanya terlihat oleh petugas.",
  },
  {
    tanya: "Dapat akunnya dari mana?",
    jawab:
      "Akunnya dibuat oleh sekolah, jadi kamu tidak perlu mendaftar. Masuk dengan NIS dan password.",
  },
  {
    tanya: "Harus pakai aplikasi HP?",
    jawab: "Tidak. Kamu bisa memakai web dengan akun yang sama, dan datanya juga sama.",
  },
  {
    tanya: "Kalau setelah diperbaiki masih rusak?",
    jawab: "Pilih Masih rusak di laporanmu. Laporannya kembali ke petugas untuk ditangani lagi.",
  },
];

/** Pertanyaan siswa sebelum masuk pertama kali, dengan jawaban pendek. */
export function TanyaJawab() {
  return (
    <section
      id="tanya-jawab"
      aria-labelledby="judul-tanya-jawab"
      className="grid gap-x-12 gap-y-6 px-[5vw] pt-16 pb-20 lg:grid-cols-[5fr_7fr] lg:pt-24 lg:pb-32"
    >
      <h2
        id="judul-tanya-jawab"
        className="text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05] font-bold tracking-[-0.03em]"
      >
        Tanya jawab
      </h2>
      <div className="border-t">
        {DAFTAR.map(({ tanya, jawab }) => (
          <details key={tanya} className="group border-b">
            <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 py-4 text-lg text-pretty font-semibold hover:text-aksi [&::-webkit-details-marker]:hidden">
              {tanya}
              <ChevronDown
                aria-hidden="true"
                className="size-6 shrink-0 transition-transform duration-200 group-open:rotate-180"
              />
            </summary>
            <p className="max-w-[60ch] pb-6 text-base text-pretty leading-[1.55] text-redup">
              {jawab}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
