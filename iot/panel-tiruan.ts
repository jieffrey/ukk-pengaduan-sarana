// Panel tiruan: menirukan alat di ruangan lewat terminal, dengan endpoint yang sama.
// Salin .env.example jadi .env, isi kuncinya, lalu jalankan `bun panel-tiruan.ts` di folder iot.

import { createInterface } from "node:readline";

const LAMA_SESI = 15_000; // waktu untuk menekan tombol setelah kartu ditempel
const LAMA_MERAH = 1_000;
const JEDA_STATUS = 5_000;

// `perintah` diketik di terminal, `kode` nama barangnya di API.
const DAFTAR_TOMBOL = [
  { perintah: "ac", kode: "ac", nama: "AC" },
  { perintah: "lampu", kode: "lampu", nama: "Lampu" },
  { perintah: "proyektor", kode: "proyektor", nama: "Proyektor" },
  { perintah: "meja", kode: "meja_kursi", nama: "Meja/Kursi" },
];

const LAMPU_STATUS = { Menunggu: "nyala", Proses: "kedip" };

type Tombol = (typeof DAFTAR_TOMBOL)[number];
type Status = keyof typeof LAMPU_STATUS | null;
type Balasan<T> = { ok: true; data: T } | { ok: false; message: string };

const ALAMAT = `${bacaEnv("BACKEND_URL")}/api/v1/panel`;
const KUNCI = bacaEnv("KUNCI_ALAT");

let ruangan = "";
let status: Record<string, Status> = {};
let kartu: string | null = null; // kosong berarti lampu hijau mati
let merah = false;
let pengaturSesi: ReturnType<typeof setTimeout> | undefined;
let pengaturMerah: ReturnType<typeof setTimeout> | undefined;
let keadaanTerakhir = "";
let lampuTerakhir = "";

/** Membaca variabel lingkungan. Bun juga mengambilnya dari file .env di folder yang sama. */
function bacaEnv(nama: string): string {
  const nilai = process.env[nama];
  if (!nilai) {
    console.error(`${nama} belum diisi. Salin .env.example jadi .env, lalu isi.`);
    process.exit(1);
  }
  return nilai;
}

/**
 * Mengirim satu permintaan ke backend, dengan kunci alat di header.
 * Input: path setelah /panel, dan isinya kalau ada. Output: data, atau pesan kalau gagal.
 */
async function minta<T>(path: string, isi?: object): Promise<Balasan<T>> {
  try {
    const res = await fetch(ALAMAT + path, {
      method: isi ? "POST" : "GET",
      headers: { "X-Kunci-Alat": KUNCI, "Content-Type": "application/json" },
      body: isi && JSON.stringify(isi),
      // Tanpa batas waktu, panel ikut diam kalau backend tidak pernah menjawab.
      signal: AbortSignal.timeout(5_000),
    });
    return { ok: res.ok, ...(await res.json()) };
  } catch {
    return { ok: false, message: "Tidak tersambung" };
  }
}

/** Menulis keadaan semua lampu, hanya kalau ada yang berubah. */
function tampilkanLampu(): void {
  const barang = DAFTAR_TOMBOL.map(({ nama, kode }) => {
    const isi = status[kode];
    return `[${nama} ${isi ? LAMPU_STATUS[isi] : "mati"}]`;
  });
  const hijau = `[hijau ${kartu ? "nyala" : "mati"}]`;
  const lampu = [...barang, hijau, `[merah ${merah ? "nyala" : "mati"}]`].join(" ");
  if (lampu !== lampuTerakhir) console.log(lampu);
  lampuTerakhir = lampu;
}

/** Menyalakan lampu merah sebentar. Input: alasannya. */
function tolak(pesan: string): void {
  console.log(`${pesan}.`);
  merah = true;
  clearTimeout(pengaturMerah);
  pengaturMerah = setTimeout(() => {
    merah = false;
    tampilkanLampu();
  }, LAMA_MERAH);
  tampilkanLampu();
}

/** Memberi waktu 15 detik untuk menekan tombol. Waktunya mulai lagi tiap kali dipanggil. */
function mulaiSesi(uid: string): void {
  kartu = uid;
  clearTimeout(pengaturSesi);
  pengaturSesi = setTimeout(() => {
    kartu = null;
    console.log("Waktu habis. Tempelkan kartu lagi untuk melapor.");
    tampilkanLampu();
  }, LAMA_SESI);
  tampilkanLampu();
}

/** Mengambil status barang di ruangan ini untuk lampunya. */
async function ambilStatus(): Promise<void> {
  const balasan = await minta<{ ruangan: string; status: typeof status }>("");
  if (balasan.ok) ({ ruangan, status } = balasan.data);

  const keadaan = balasan.ok
    ? `Panel lapor ${ruangan} siap. Tempelkan kartu.`
    : `${balasan.message}. Dicoba lagi tiap 5 detik.`;
  if (keadaan !== keadaanTerakhir) console.log(keadaan);
  keadaanTerakhir = keadaan;
  if (balasan.ok) tampilkanLampu();
}

async function pantauStatus(): Promise<void> {
  for (;;) {
    await ambilStatus();
    await Bun.sleep(JEDA_STATUS);
  }
}

async function tempelKartu(uid: string): Promise<void> {
  // Kartu baru selalu mengakhiri sesi sebelumnya, juga kalau kartunya tidak terdaftar.
  clearTimeout(pengaturSesi);
  kartu = null;
  const balasan = await minta<{ nama: string }>("/kartu", { uid });
  if (!balasan.ok) return tolak(balasan.message);
  console.log(`Halo ${balasan.data.nama}. Tekan tombol barang yang rusak.`);
  mulaiSesi(uid);
}

async function tekanTombol({ nama, kode }: Tombol): Promise<void> {
  if (!kartu) return tolak("Tempelkan kartu dulu");
  const uid = kartu;
  mulaiSesi(uid);
  const balasan = await minta<{ hasil: string; jumlah: number }>("/laporan", { uid, barang: kode });
  if (!balasan.ok) return tolak(balasan.message);

  // Lampunya langsung berubah, tanpa menunggu putaran berikutnya.
  await ambilStatus();
  const { hasil, jumlah } = balasan.data;
  console.log(
    hasil === "ikut"
      ? `${nama} di ${ruangan} sudah dilaporkan, kamu ikut. Jumlahnya ${jumlah} siswa.`
      : `${nama} di ${ruangan} dilaporkan.`,
  );
}

// Sengaja tidak ditunggu, supaya perintah bisa diketik sambil statusnya diambil.
pantauStatus();

for await (const baris of createInterface({ input: process.stdin })) {
  const [perintah, ...sisa] = baris.trim().toLowerCase().split(/\s+/);
  const tombol = DAFTAR_TOMBOL.find((t) => t.perintah === perintah);
  if (perintah === "keluar") break;
  if (tombol) await tekanTombol(tombol);
  else if (perintah === "kartu") await tempelKartu(sisa.join(" "));
  else if (perintah) {
    console.log("Perintahnya: kartu 01:02:03:04, ac, lampu, proyektor, meja, keluar");
  }
}
process.exit();
