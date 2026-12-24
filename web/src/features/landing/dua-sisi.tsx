import Image from "next/image";

/** Tampilan asli denah admin, dengan aplikasi HP siswa di depannya. Keduanya memakai data demo. */
export function DuaSisi() {
  return (
    <section className="relative overflow-clip bg-latar pt-20 lg:pt-32">
      <div className="grid gap-x-12 gap-y-3 px-[5vw] lg:grid-cols-[7fr_5fr] lg:items-end">
        <h2 className="max-w-[13em] text-[clamp(2rem,4.5vw,3.5rem)] text-balance leading-[1.05] font-bold tracking-[-0.03em]">
          Siswa lapor dari HP, petugas menanganinya di web.
        </h2>
        <p className="max-w-[26rem] text-base text-pretty leading-[1.55] text-redup lg:text-lg">
          Dua layar ini membuka laporan yang sama di Ruang 22. Nama dan laporannya hanya contoh.
        </p>
      </div>
      {/* Gambarnya sudah diperkecil dan sudah WebP, jadi tidak perlu diolah lagi oleh server. */}
      <div className="relative mt-10 pb-[72vw] md:pb-[33vw] lg:mt-16 lg:pb-[5vw]">
        <Image
          src="/landing/denah-admin.webp"
          alt="Denah di halaman admin. Ruang 22 dipilih, dan di sampingnya ada keterangan laporan, isian umpan balik, dan tombol Mulai proses."
          width={1935}
          height={1170}
          unoptimized
          className="ml-[-38vw] w-[165vw] max-w-none border lg:ml-[12.5vw] lg:w-[87.5vw] lg:rounded-l-xl lg:border-r-0"
        />
        <Image
          src="/landing/denah-siswa.webp"
          alt="Denah di aplikasi HP siswa. Ruang 22 dipilih, dan di bawahnya ada laporan siswa itu dengan tombol Lihat progres."
          width={640}
          height={1385}
          unoptimized
          className="absolute right-[5vw] bottom-0 w-[54vw] rounded-xl border-6 border-teks md:w-[34vw] lg:right-auto lg:left-[5vw] lg:w-[21vw] lg:border-8"
        />
      </div>
    </section>
  );
}
