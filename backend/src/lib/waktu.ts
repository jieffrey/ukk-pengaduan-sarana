const FORMAT_WIB = new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta" });

/** Rentang waktu setengah terbuka: `mulai` ikut dihitung, `akhir` tidak. */
export type Rentang = { mulai: Date; akhir: Date };

/**
 * Mengubah waktu menjadi tanggal kalender WIB.
 * Input: objek Date. Output: teks berformat YYYY-MM-DD.
 */
export function tanggalWib(waktu: Date): string {
  return FORMAT_WIB.format(waktu);
}

const FORMAT_WAKTU_WIB = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jakarta",
  dateStyle: "short",
  timeStyle: "short",
});

/**
 * Mengubah waktu menjadi tanggal dan jam WIB yang dikenali Excel sebagai tanggal.
 * Input: objek Date. Output: teks berformat YYYY-MM-DD HH:MM.
 */
export function waktuWib(waktu: Date): string {
  return FORMAT_WAKTU_WIB.format(waktu);
}

// WIB selalu UTC+7 dan tidak mengenal waktu musim panas. Tanggal yang lewat dari akhir bulan
// digeser Date.UTC ke bulan berikutnya.
function awalHariWib(tahun: number, bulan: number, hari: number): Date {
  return new Date(Date.UTC(tahun, bulan - 1, hari, -7));
}

/**
 * Menghitung awal dan akhir satu hari dalam WIB.
 * Input: YYYY-MM-DD. Output: rentang, atau null kalau tanggalnya tidak ada di kalender.
 */
export function rentangHari(tanggal: string): Rentang | null {
  const cocok = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tanggal);
  if (!cocok) return null;
  const [tahun = 0, bulan = 0, hari = 0] = cocok.slice(1).map(Number);

  const mulai = awalHariWib(tahun, bulan, hari);
  // Tanggal seperti 2026-02-30 bergeser ke bulan berikutnya, jadi hasilnya tidak sama lagi.
  if (tanggalWib(mulai) !== tanggal) return null;
  return { mulai, akhir: awalHariWib(tahun, bulan, hari + 1) };
}

/**
 * Menghitung awal dan akhir satu bulan dalam WIB.
 * Input: YYYY-MM. Output: rentang, atau null kalau bulannya tidak sah.
 */
export function rentangBulan(bulanTahun: string): Rentang | null {
  const hariPertama = rentangHari(`${bulanTahun}-01`);
  if (!hariPertama) return null;
  const [tahun = 0, bulan = 0] = bulanTahun.split("-").map(Number);
  return { mulai: hariPertama.mulai, akhir: awalHariWib(tahun, bulan + 1, 1) };
}

/**
 * Menyusun daftar bulan terakhir dalam WIB, dari yang paling lama sampai bulan berjalan.
 * Input: waktu sekarang dan jumlah bulan. Output: daftar YYYY-MM.
 */
export function bulanTerakhir(sekarang: Date, jumlah: number): string[] {
  const [tahun = 0, bulan = 0] = tanggalWib(sekarang).split("-").map(Number);
  return Array.from({ length: jumlah }, (_, urutan) =>
    tanggalWib(awalHariWib(tahun, bulan - jumlah + 1 + urutan, 1)).slice(0, 7),
  );
}

/** Menghitung minggu berjalan dalam WIB, mulai Senin. Input: waktu sekarang. Output: rentang. */
export function rentangMinggu(sekarang: Date): Rentang {
  const [tahun = 0, bulan = 0, hari = 0] = tanggalWib(sekarang).split("-").map(Number);
  // getUTCDay bernilai 0 untuk Minggu, jadi digeser supaya Senin yang bernilai 0.
  const sejakSenin = (new Date(Date.UTC(tahun, bulan - 1, hari)).getUTCDay() + 6) % 7;
  const senin = hari - sejakSenin;
  return { mulai: awalHariWib(tahun, bulan, senin), akhir: awalHariWib(tahun, bulan, senin + 7) };
}
