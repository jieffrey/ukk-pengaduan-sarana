import { type Context, Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import { angkaWajib, idDariPath, inputSalah, teksOpsional, teksWajib } from "../../lib/validasi";
import { type Rentang, rentangBulan, rentangHari } from "../../lib/waktu";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { cariAspirasi, DAFTAR_STATUS, type FilterAspirasi } from "./aspirasi.repository";
import { bukaFoto, kirimAspirasi } from "./aspirasi.service";
import { fotoTerlaluBesar, UKURAN_FOTO_MAKS } from "./foto";

const PER_HALAMAN = 10;
// Sisa 1 MB untuk isian teks dan pembungkus multipart.
const UKURAN_BODY_MAKS = UKURAN_FOTO_MAKS + 1024 * 1024;

export const aspirasiRoutes = new Hono<EnvSesi>();

function bacaFoto(nilai: unknown): File | null {
  if (nilai === undefined || nilai === "") return null;
  if (!(nilai instanceof File)) throw inputSalah("Foto harus berupa file");
  // Browser tetap mengirim file berukuran 0 kalau tidak ada foto yang dipilih.
  return nilai.size === 0 ? null : nilai;
}

function bacaRentang(
  nilai: string,
  hitung: (teks: string) => Rentang | null,
  pesan: string,
): Rentang | undefined {
  if (!nilai) return undefined;
  const rentang = hitung(nilai);
  if (!rentang) throw inputSalah(pesan);
  return rentang;
}

// Filter yang kosong diabaikan, karena form di web mengirim semua kolom.
function bacaFilter(c: Context): FilterAspirasi {
  const query = (nama: string) => teksOpsional(c.req.query(nama), nama, 20);

  const status = DAFTAR_STATUS.find((nama) => nama === query("status"));
  if (query("status") && !status) {
    throw inputSalah(`Status harus salah satu dari ${DAFTAR_STATUS.join(", ")}`);
  }
  return {
    hari: bacaRentang(query("tanggal"), rentangHari, "Tanggal harus seperti 2026-12-05"),
    bulan: bacaRentang(query("bulan"), rentangBulan, "Bulan harus seperti 2026-12"),
    nis: query("nis") || undefined,
    idKategori: query("id_kategori") ? angkaWajib(query("id_kategori"), "Kategori") : undefined,
    status,
  };
}

async function balasDaftar(c: Context, filter: FilterAspirasi) {
  const halaman = angkaWajib(c.req.query("halaman") || "1", "Halaman");
  const perHalaman = angkaWajib(
    c.req.query("per_halaman") || String(PER_HALAMAN),
    "Per halaman",
    100,
  );
  const { baris, total } = await cariAspirasi(filter, halaman, perHalaman);
  return c.json({ data: baris, meta: { total, halaman, per_halaman: perHalaman } });
}

aspirasiRoutes.post(
  "/",
  wajibLogin("siswa"),
  bodyLimit({
    maxSize: UKURAN_BODY_MAKS,
    onError: () => {
      throw fotoTerlaluBesar();
    },
  }),
  async (c) => {
    const form = await c.req.parseBody().catch(() => {
      throw inputSalah("Form tidak bisa dibaca. Kirim sebagai multipart/form-data");
    });
    const data = {
      nis: c.get("sesi").id,
      idKategori: angkaWajib(form.id_kategori, "Kategori"),
      lokasi: teksWajib(form.lokasi, "Lokasi", 50),
      ket: teksWajib(form.ket, "Keterangan", 500),
    };
    const idAspirasi = await kirimAspirasi(data, bacaFoto(form.foto));
    return c.json({ data: { id_aspirasi: idAspirasi } }, 201);
  },
);

aspirasiRoutes.get("/", wajibLogin("admin"), (c) => balasDaftar(c, bacaFilter(c)));

// NIS diambil dari sesi, jadi siswa tidak bisa meminta daftar milik siswa lain.
aspirasiRoutes.get("/saya", wajibLogin("siswa"), (c) => balasDaftar(c, { nis: c.get("sesi").id }));

aspirasiRoutes.get("/:id/foto", wajibLogin("siswa", "admin"), (c) =>
  bukaFoto(c.get("sesi"), idDariPath(c, "Aspirasi")),
);
