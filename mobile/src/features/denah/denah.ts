// Isi berkas ini sama dengan web/src/features/denah/denah.ts. Kalau diubah, ubah dua-duanya.
//
// Menghitung bentuk denah miring dari data ruangan. Fungsi murni: tidak memakai React, DOM, atau
// warna, jadi file yang sama dipakai di web dan mobile. Yang menggambar cukup memetakan hasilnya ke
// <polygon> (web) atau <Polygon> dari react-native-svg (mobile).

export type Sisi = "atas" | "kanan" | "bawah" | "kiri" | "tengah" | "luar";

/** Satu petak di denah. `nama` null berarti lorong: tempatnya dikosongkan. */
export type RuanganDenah = {
  id_ruangan: number;
  lantai: number;
  sisi: Sisi;
  urutan: number;
  nama: string | null;
  label: string | null;
  datar: boolean;
};

export type Muka = "atas" | "depan" | "samping";

/** `ruangan` null berarti atap sisi yang tidak sampai ke lantai ini. Urutannya dari belakang ke depan. */
export type Bidang = { titik: string; muka: Muka; ruangan: RuanganDenah | null; dipilih: boolean };

export type Label = { ruangan: RuanganDenah; x: number; y: number };

export type GambarDenah = { alas: string; bidang: Bidang[]; label: Label[] };

type Kotak = {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  ruangan: RuanganDenah | null;
};

const LEBAR_SISI = 2.5;
const TINGGI_RUANG = 0.95;
const TINGGI_ATAP = 0.35;
const TINGGI_NAIK = 0.35; // Ruang yang dipilih sedikit terangkat.
const CELAH = 0.07;
const LEBAR_LUAR = 3.6;
const SISI_KELILING = ["atas", "kiri", "kanan", "bawah"] as const;

function urut(ruangan: RuanganDenah[], lantai: number, sisi: Sisi): RuanganDenah[] {
  return ruangan
    .filter((r) => r.lantai === lantai && r.sisi === sisi)
    .sort((a, b) => a.urutan - b.urutan);
}

// Ukuran dihitung dari lantai terpadat, supaya gedung tidak berubah bentuk saat lantai diganti.
function terbanyak(ruangan: RuanganDenah[], sisi: readonly Sisi[]): number {
  const jumlah = new Map<string, number>();
  for (const r of ruangan) {
    if (!sisi.includes(r.sisi)) continue;
    const kunci = `${r.lantai}-${r.sisi}`;
    jumlah.set(kunci, (jumlah.get(kunci) ?? 0) + 1);
  }
  return Math.max(0, ...jumlah.values());
}

/**
 * Menyusun kotak tiap ruangan di satu lantai, dalam satuan denah (belum miring).
 * Input: semua ruangan satu gedung dan nomor lantai. Output: kotak dan ukuran gedung.
 */
function susunKotak(ruangan: RuanganDenah[], lantai: number) {
  const d = LEBAR_SISI;
  const panjang = Math.max(13, 2.6 * terbanyak(ruangan, ["atas", "bawah"]));
  const dalam = 2 * d + Math.max(4, 1.75 * terbanyak(ruangan, ["kiri", "kanan"]));
  const adaLuar = ruangan.some((r) => r.sisi === "luar");
  const total = adaLuar ? panjang + LEBAR_LUAR : panjang;
  const isi = (sisi: Sisi) => urut(ruangan, lantai, sisi);

  // Kalau sisi atas tidak sampai lantai ini, sisi kanan menyambung sampai ke ujung.
  const kananPenuh = isi("atas").length === 0 && isi("kanan").length > 0;
  const tempat = {
    atas: [0, 0, kananPenuh ? panjang - d : panjang, d],
    kiri: [0, d, d, dalam - d],
    kanan: [panjang - d, kananPenuh ? 0 : d, panjang, dalam - d],
    bawah: [0, dalam - d, panjang, dalam],
  } as const;

  const kotak: Kotak[] = [];
  for (const sisi of SISI_KELILING) {
    const [x0, y0, x1, y1] = tempat[sisi];
    const petak = isi(sisi);
    if (petak.length === 0) {
      if (ruangan.some((r) => r.sisi === sisi)) kotak.push({ x0, y0, x1, y1, ruangan: null });
      continue;
    }
    const mendatar = sisi === "atas" || sisi === "bawah";
    const lebar = (mendatar ? x1 - x0 : y1 - y0) / petak.length;
    petak.forEach((r, i) => {
      if (r.nama === null) return;
      const mulai = i * lebar + CELAH;
      const akhir = (i + 1) * lebar - CELAH;
      kotak.push(
        mendatar
          ? { x0: x0 + mulai, x1: x0 + akhir, y0: y0 + CELAH, y1: y1 - CELAH, ruangan: r }
          : { x0: x0 + CELAH, x1: x1 - CELAH, y0: y0 + mulai, y1: y0 + akhir, ruangan: r },
      );
    });
  }

  // Lapangan dan halaman ada di lantai 1, tapi tetap terlihat dari lantai lain.
  for (const r of urut(ruangan, 1, "tengah")) {
    const j = d + 0.4;
    kotak.push({ x0: j, y0: j, x1: panjang - j, y1: dalam - j, ruangan: r });
  }
  // Bangunan di luar gedung, misalnya musholla, dari lantai lain hanya terlihat atapnya.
  const luar = urut(ruangan, 1, "luar").filter((r) => r.nama !== null);
  const lebarLuar = Math.min(4.8, (dalam - 1) / Math.max(1, luar.length));
  luar.forEach((r, i) => {
    const y0 = dalam / 2 + (i - luar.length / 2) * lebarLuar;
    const terlihat = lantai === 1 || r.datar;
    kotak.push({
      x0: panjang + 0.5,
      x1: total,
      y0,
      y1: y0 + lebarLuar - 0.2,
      ruangan: terlihat ? r : null,
    });
  });
  return { kotak, total, dalam };
}

/**
 * Menghitung semua bidang dan letak label denah satu lantai.
 * Input: ruangan satu gedung, nomor lantai, id ruangan yang dipilih, serta lebar dan tinggi gambar.
 * Output: alas, bidang yang siap digambar berurutan, dan titik tengah tiap label.
 */
export function gambarDenah(
  ruangan: RuanganDenah[],
  lantai: number,
  dipilih: number | null,
  lebar: number,
  tinggi: number,
): GambarDenah {
  const { kotak, total, dalam } = susunKotak(ruangan, lantai);
  const skala = Math.min(
    lebar / ((total + dalam + 2) * 0.866),
    tinggi / ((total + dalam + 2) * 0.5 + TINGGI_RUANG + TINGGI_NAIK),
  );
  const geserX = lebar / 2 - (total - dalam) * 0.433 * skala;
  const tinggiIsi = ((total + dalam) * 0.5 + TINGGI_RUANG + TINGGI_NAIK) * skala;
  const geserY = (tinggi - tinggiIsi) / 2 + (TINGGI_RUANG + TINGGI_NAIK) * skala;

  // Rumus isometrik: x ke kanan bawah, y ke kiri bawah, z ke atas.
  const titik = (x: number, y: number, z: number): [number, number] => [
    geserX + (x - y) * 0.866 * skala,
    geserY + (x + y) * 0.5 * skala - z * skala,
  ];
  const teks = (sudut: [number, number, number][]) =>
    sudut
      .map(([x, y, z]) =>
        titik(x, y, z)
          .map((n) => n.toFixed(1))
          .join(","),
      )
      .join(" ");

  const bidang: Bidang[] = [];
  const label: Label[] = [];
  // Bidang datar digambar dulu, lalu balok dari yang paling belakang.
  const jarak = (k: Kotak) => (k.ruangan?.datar ? -100 : 0) + k.x0 + k.y0;

  for (const { x0, y0, x1, y1, ruangan: r } of kotak.sort((a, b) => jarak(a) - jarak(b))) {
    const aktif = r !== null && r.id_ruangan === dipilih;
    const z = r?.datar ? 0 : r ? TINGGI_RUANG + (aktif ? TINGGI_NAIK : 0) : TINGGI_ATAP;
    const tambah = (muka: Muka, sudut: [number, number, number][]) =>
      bidang.push({ titik: teks(sudut), muka, ruangan: r, dipilih: aktif });

    if (z > 0) {
      tambah("depan", [
        [x0, y1, z],
        [x1, y1, z],
        [x1, y1, 0],
        [x0, y1, 0],
      ]);
      tambah("samping", [
        [x1, y0, z],
        [x1, y1, z],
        [x1, y1, 0],
        [x1, y0, 0],
      ]);
    }
    tambah("atas", [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1, z],
    ]);
    if (r) {
      const [x, y] = titik((x0 + x1) / 2, (y0 + y1) / 2, z);
      label.push({ ruangan: r, x, y });
    }
  }

  const a = -0.4;
  const alas = teks([
    [a, a, 0],
    [total - a, a, 0],
    [total - a, dalam - a, 0],
    [a, dalam - a, 0],
  ]);
  return { alas, bidang, label };
}
