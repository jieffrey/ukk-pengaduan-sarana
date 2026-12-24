import { Hono } from "hono";
import {
  angkaWajib,
  bacaJson,
  idDariPath,
  inputSalah,
  teksOpsional,
  teksWajib,
} from "../../lib/validasi";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import {
  ambilDenah,
  ambilSemuaRuangan,
  DAFTAR_SISI,
  type Letak,
  type Sisi,
} from "./ruangan.repository";
import {
  gantiNamaGedung,
  gantiNamaRuangan,
  geserRuangan,
  hapusRuangan,
  kosongkanSisi,
  tambahGedung,
  tambahKelas,
  tambahLorong,
  tambahRuangan,
} from "./ruangan.service";

const PANJANG_NAMA = 30;
const PANJANG_LABEL = 10;
const LANTAI_MAKS = 10;
const KELAS_SEKALI_TAMBAH = 12;
/** Sisi yang mengelilingi gedung. Kelas bernomor dan lorong hanya ada di sini. */
const SISI_KELILING: readonly Sisi[] = ["atas", "kanan", "bawah", "kiri"];

export const ruanganRoutes = new Hono<EnvSesi>();

function bacaLetak(isian: Record<string, unknown>, sisiBoleh: readonly Sisi[]): Letak {
  const sisi = sisiBoleh.find((nama) => nama === isian.sisi);
  if (!sisi) throw inputSalah(`Sisi harus salah satu dari ${sisiBoleh.join(", ")}`);

  const lantai = angkaWajib(isian.lantai, "Lantai", LANTAI_MAKS);
  if (!SISI_KELILING.includes(sisi) && lantai !== 1) {
    throw inputSalah("Bagian tengah dan luar gedung hanya ada di lantai 1");
  }
  return { id_gedung: angkaWajib(isian.id_gedung, "Gedung"), lantai, sisi };
}

// Label adalah tulisan di denah. Nama yang cukup pendek bisa langsung jadi label.
function bacaNamaDanLabel(body: Record<string, unknown>): { nama: string; label: string } {
  const nama = teksWajib(body.nama, "Nama ruangan", PANJANG_NAMA);
  const label = teksOpsional(body.label, "Label", PANJANG_LABEL) || nama;
  if (label.length > PANJANG_LABEL) {
    throw inputSalah(
      `Nama lebih dari ${PANJANG_LABEL} karakter. Isi juga label singkat untuk ditulis di denah`,
    );
  }
  return { nama, label };
}

ruanganRoutes.get("/", wajibLogin("siswa", "admin"), async (c) => {
  return c.json({ data: await ambilSemuaRuangan() });
});

ruanganRoutes.get("/denah", wajibLogin("siswa", "admin"), async (c) => {
  return c.json({ data: await ambilDenah() });
});

ruanganRoutes.post("/gedung", wajibLogin("admin"), async (c) => {
  const body = await bacaJson(c);
  const gedung = await tambahGedung(teksWajib(body.nama, "Nama gedung", PANJANG_NAMA));
  return c.json({ data: gedung }, 201);
});

ruanganRoutes.put("/gedung/:id", wajibLogin("admin"), async (c) => {
  const id = idDariPath(c, "Gedung");
  const body = await bacaJson(c);
  const gedung = await gantiNamaGedung(id, teksWajib(body.nama, "Nama gedung", PANJANG_NAMA));
  return c.json({ data: gedung });
});

ruanganRoutes.post("/", wajibLogin("admin"), async (c) => {
  const body = await bacaJson(c);
  const letak = bacaLetak(body, DAFTAR_SISI);
  // Bagian tengah selalu tempat terbuka. Di luar gedung bisa bangunan, bisa juga tempat terbuka.
  const datar = letak.sisi === "tengah" || (letak.sisi === "luar" && body.datar === true);
  const ruangan = await tambahRuangan(letak, { ...bacaNamaDanLabel(body), datar });
  return c.json({ data: ruangan }, 201);
});

ruanganRoutes.post("/kelas", wajibLogin("admin"), async (c) => {
  const body = await bacaJson(c);
  const letak = bacaLetak(body, SISI_KELILING);
  const dari = angkaWajib(body.dari, "Nomor awal", 999);
  const sampai = angkaWajib(body.sampai, "Nomor akhir", 999);
  if (sampai < dari) throw inputSalah("Nomor akhir harus sama atau lebih besar dari nomor awal");
  if (sampai - dari + 1 > KELAS_SEKALI_TAMBAH) {
    throw inputSalah(
      `Maksimal ${KELAS_SEKALI_TAMBAH} kelas sekali tambah. Bagi jadi beberapa kali`,
    );
  }
  return c.json({ data: await tambahKelas(letak, dari, sampai) }, 201);
});

ruanganRoutes.post("/lorong", wajibLogin("admin"), async (c) => {
  const letak = bacaLetak(await bacaJson(c), SISI_KELILING);
  return c.json({ data: await tambahLorong(letak) }, 201);
});

ruanganRoutes.delete("/sisi", wajibLogin("admin"), async (c) => {
  await kosongkanSisi(bacaLetak(c.req.query(), DAFTAR_SISI));
  return c.json({ data: null });
});

ruanganRoutes.put("/:id", wajibLogin("admin"), async (c) => {
  const id = idDariPath(c, "Ruangan");
  const { nama, label } = bacaNamaDanLabel(await bacaJson(c));
  return c.json({ data: await gantiNamaRuangan(id, nama, label) });
});

ruanganRoutes.patch("/:id/urutan", wajibLogin("admin"), async (c) => {
  const id = idDariPath(c, "Ruangan");
  const { geser } = await bacaJson(c);
  if (geser !== -1 && geser !== 1) {
    throw inputSalah("Geser harus -1 (ke arah awal) atau 1 (ke arah akhir)");
  }
  return c.json({ data: await geserRuangan(id, geser) });
});

ruanganRoutes.delete("/:id", wajibLogin("admin"), async (c) => {
  await hapusRuangan(idDariPath(c, "Ruangan"));
  return c.json({ data: null });
});
