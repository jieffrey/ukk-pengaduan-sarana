import { beforeEach, describe, expect, test } from "bun:test";
import { app } from "../src/app";
import { sql } from "../src/db/client";
import { susunCsv } from "../src/lib/csv";
import { simpanAspirasi } from "../src/modules/aspirasi/aspirasi.repository";
import { cookieLogin, isiAkunTes, isiRuanganTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const ani = await cookieLogin("siswa", "0011");
const budi = await cookieLogin("siswa", "0022");

const kirim = (ket: string, nis = "0011", idRuangan = 1) =>
  simpanAspirasi({ nis, idKategori: 1, idRuangan, ket, foto: null });

beforeEach(async () => {
  await isiAkunTes();
  await isiRuanganTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC')`;
});

describe("susun CSV", () => {
  test("diawali BOM, dan isi berkoma, berkutip, atau berbaris banyak tetap satu sel", () => {
    expect(susunCsv(["A", "B"], [['kata "x", y', "baris 1\nbaris 2"]])).toBe(
      '\uFEFF"A","B"\r\n"kata ""x"", y","baris 1\nbaris 2"\r\n',
    );
  });

  test("isian yang bisa dibaca sebagai rumus diberi kutip satu di depan", () => {
    const isi = ["=1+1", "+62812", "-5", "@SUM(A1)", "a=b", 3, null];
    expect(susunCsv(["x"], [isi]).split("\r\n")[1]).toBe(
      `"'=1+1","'+62812","'-5","'@SUM(A1)","a=b","3",""`,
    );
  });
});

describe("GET /aspirasi/unduh", () => {
  const unduh = async (query = "", cookie = admin) => {
    const res = await app.request(`/api/v1/aspirasi/unduh?${query}`, {
      headers: { Cookie: cookie },
    });
    return { status: res.status, headers: res.headers, isi: Buffer.from(await res.arrayBuffer()) };
  };

  test("mengirim file CSV UTF-8 dengan BOM, dari aspirasi yang terbaru", async () => {
    await kirim("Kipas é bunyi");
    await sql`INSERT INTO dukungan (id_aspirasi, nis) VALUES (1, '0022')`;
    await kirim("=HYPERLINK(1)", "0022", 3);
    const { status, headers, isi } = await unduh();
    expect(status).toBe(200);
    expect(headers.get("Content-Type")).toBe("text/csv; charset=utf-8");
    expect(headers.get("Content-Disposition")).toMatch(/filename="aspirasi-\d{4}-\d\d-\d\d\.csv"/);
    expect([...isi.subarray(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);

    const [kepala, pertama, kedua] = isi.toString("utf8").split("\r\n");
    expect(kepala).toContain('"Tanggal","Lokasi","Kategori","Keterangan","NIS","Siswa"');
    expect(pertama).toContain(`"Lab RPL, Gedung 1 lantai 3","AC","'=HYPERLINK(1)","0022","Budi"`);
    expect(kedua).toContain('"Kipas é bunyi","0011","Ani","X RPL","1","Menunggu",""');
    expect(kedua).toMatch(/^"\d{4}-\d\d-\d\d \d\d:\d\d"/);
  });

  test("mengikuti filter, dan tidak dibatasi 10 baris", async () => {
    for (let nomor = 1; nomor <= 12; nomor++) await kirim(`Nomor ${nomor}`);
    await kirim("Milik Budi", "0022");
    await sql`UPDATE aspirasi SET status = 'Proses' WHERE id_aspirasi = 1`;
    const jumlahBaris = async (query: string) =>
      (await unduh(query)).isi.toString("utf8").trim().split("\r\n").length - 1;
    expect(await jumlahBaris("")).toBe(13);
    expect(await jumlahBaris("nis=0011")).toBe(12);
    expect(await jumlahBaris("status=Proses")).toBe(1);
    expect(await jumlahBaris("bulan=2020-01")).toBe(0);
    expect((await unduh("status=Proses")).isi.toString("utf8")).toContain('"Diproses"');
  });

  test("filter salah 400, belum login 401, siswa 403", async () => {
    expect((await unduh("tanggal=besok")).status).toBe(400);
    expect((await unduh("", "")).status).toBe(401);
    expect((await unduh("", ani)).status).toBe(403);
  });
});

describe("GET /aspirasi/penanda", () => {
  const penanda = async () => {
    const { status, isi } = await panggil("GET", "/aspirasi/penanda", { cookie: admin });
    expect(status).toBe(200);
    return isi.data.penanda as string;
  };

  test("berubah setiap ada data baru, dan tetap kalau tidak ada", async () => {
    const terlihat = [await penanda()];
    const ubah = async (aksi: () => Promise<unknown>) => {
      await aksi();
      terlihat.push(await penanda());
      expect(await penanda()).toBe(terlihat.at(-1) ?? "");
    };
    const sebagaiAdmin = (method: string, path: string, json: unknown) =>
      panggil(method, `/aspirasi/1${path}`, { cookie: admin, json });

    await ubah(() => kirim("Rusak"));
    await ubah(() => panggil("PUT", "/aspirasi/1/dukungan", { cookie: budi }));
    await ubah(() => panggil("DELETE", "/aspirasi/1/dukungan", { cookie: budi }));
    await ubah(() => panggil("PUT", "/aspirasi/1/dukungan", { cookie: budi }));
    await ubah(() => sebagaiAdmin("PATCH", "/status", { status: "Proses" }));
    await ubah(() => sebagaiAdmin("POST", "/progres", { catatan: "Dibongkar" }));
    await ubah(() => sebagaiAdmin("PATCH", "/status", { status: "Selesai", feedback: "Beres" }));
    await ubah(() =>
      panggil("POST", "/aspirasi/1/penilaian", { cookie: ani, json: { beres: true } }),
    );

    // Batal mendukung mengembalikan penanda ke nilai sebelum didukung, dan itu memang keadaannya.
    expect(terlihat[3]).toBe(terlihat[1] ?? "");
    const berurutan = terlihat.filter((nilai, urutan) => nilai !== terlihat[urutan - 1]);
    expect(berurutan).toHaveLength(terlihat.length);
  });

  test("belum login 401, siswa 403", async () => {
    expect((await panggil("GET", "/aspirasi/penanda")).status).toBe(401);
    expect((await panggil("GET", "/aspirasi/penanda", { cookie: ani })).status).toBe(403);
  });
});
