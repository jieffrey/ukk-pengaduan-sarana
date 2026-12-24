import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import { readdir, rm } from "node:fs/promises";
import { app } from "../src/app";
import { env } from "../src/config/env";
import { sql } from "../src/db/client";
import { cookieLogin, denganHistoriGagal, isiAkunTes, isiRuanganTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const ani = await cookieLogin("siswa", "0011");
const budi = await cookieLogin("siswa", "0022");

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3];
const JPG = [0xff, 0xd8, 0xff, 0xe0, 1, 2, 3];
const WEBP = [...Buffer.from("RIFF"), 1, 2, 3, 4, ...Buffer.from("WEBP"), 5];

const file = (isi: number[] | string, nama = "foto.png", type = "image/png") =>
  new File([typeof isi === "string" ? isi : new Uint8Array(isi)], nama, { type });

type IsiForm = Record<string, string | File | null>;

function form(ubah: IsiForm = {}): FormData {
  const isi = { id_kategori: "1", id_ruangan: "1", ket: "Lampu mati", ...ubah };
  const hasil = new FormData();
  for (const [nama, nilai] of Object.entries(isi)) {
    if (nilai !== null) hasil.append(nama, nilai);
  }
  return hasil;
}

const daftarFoto = () => readdir(env.uploadDir).catch(() => []);
const hapusFolderFoto = () => rm(env.uploadDir, { recursive: true, force: true });

async function jumlahBaris() {
  const [jumlah] = await sql`
    SELECT
      (SELECT count(*) FROM input_aspirasi)::int AS input,
      (SELECT count(*) FROM aspirasi)::int AS aspirasi,
      (SELECT count(*) FROM histori_aspirasi)::int AS histori
  `;
  return jumlah;
}

beforeEach(async () => {
  await isiAkunTes();
  await isiRuanganTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC'), ('Lampu')`;
  await hapusFolderFoto();
});
afterAll(hapusFolderFoto);

describe("kirim aspirasi", () => {
  test("mengisi tiga tabel dengan status Menunggu", async () => {
    const { status, isi } = await panggil("POST", "/aspirasi", { cookie: ani, form: form() });
    expect(status).toBe(201);
    expect(isi.data).toEqual({ id_aspirasi: 1 });
    expect(await jumlahBaris()).toEqual({ input: 1, aspirasi: 1, histori: 1 });

    const [baris] = await sql`
      SELECT i.nis, i.foto, a.status, a.feedback, h.status AS status_histori, h.catatan
      FROM input_aspirasi i JOIN aspirasi a USING (id_pelaporan) JOIN histori_aspirasi h USING (id_aspirasi)
    `;
    expect(baris).toEqual({
      nis: "0011",
      foto: null,
      status: "Menunggu",
      feedback: null,
      status_histori: "Menunggu",
      catatan: null,
    });
  });

  test("lokasi ditulis server dari data ruangan, bukan dari kiriman siswa", async () => {
    await panggil("POST", "/aspirasi", { cookie: ani, form: form({ lokasi: "Kantin" }) });
    await panggil("POST", "/aspirasi", { cookie: ani, form: form({ id_ruangan: "3" }) });
    const baris = await sql`SELECT id_ruangan, lokasi FROM input_aspirasi ORDER BY id_pelaporan`;
    expect([...baris]).toEqual([
      { id_ruangan: 1, lokasi: "Ruang 4, Gedung 1 lantai 1" },
      { id_ruangan: 3, lokasi: "Lab RPL, Gedung 1 lantai 3" },
    ]);
  });

  test("lorong dan ruangan yang tidak ada ditolak, dan fotonya tidak tertinggal", async () => {
    for (const id_ruangan of ["2", "77"]) {
      const { status, isi } = await panggil("POST", "/aspirasi", {
        cookie: ani,
        form: form({ id_ruangan, foto: file(PNG) }),
      });
      expect(status).toBe(400);
      expect(isi.message).toContain("Ruangan tidak ditemukan");
    }
    expect(await daftarFoto()).toEqual([]);
    expect(await jumlahBaris()).toEqual({ input: 0, aspirasi: 0, histori: 0 });
  });

  test("foto JPG, PNG, dan WebP disimpan dengan nama acak sesuai isinya", async () => {
    for (const [isi, ekstensi] of [
      [PNG, "png"],
      [JPG, "jpg"],
      [WEBP, "webp"],
    ] as const) {
      // Nama dan tipe dari pengguna sengaja dibuat menyesatkan.
      const foto = file([...isi], "../../../jahat.exe", "text/html");
      const { status } = await panggil("POST", "/aspirasi", { cookie: ani, form: form({ foto }) });
      expect(status).toBe(201);
      const [baris] = await sql`SELECT foto FROM input_aspirasi ORDER BY id_pelaporan DESC LIMIT 1`;
      expect(baris?.foto).toMatch(new RegExp(`^[0-9a-f-]{36}\\.${ekstensi}$`));
      expect(await daftarFoto()).toContain(baris?.foto);
    }
  });

  test("input file yang dibiarkan kosong dianggap tanpa foto", async () => {
    const { status } = await panggil("POST", "/aspirasi", {
      cookie: ani,
      form: form({ foto: file("", "") }),
    });
    expect(status).toBe(201);
    expect(await daftarFoto()).toEqual([]);
  });

  test("file yang isinya bukan foto ditolak walaupun ekstensinya benar", async () => {
    for (const foto of [file("<script>alert(1)</script>"), file("RIFF1234WAVE")]) {
      const { status, isi } = await panggil("POST", "/aspirasi", {
        cookie: ani,
        form: form({ foto }),
      });
      expect(status).toBe(400);
      expect(isi.message).toContain("JPG, PNG, atau WebP");
    }
    expect(await daftarFoto()).toEqual([]);
    expect(await jumlahBaris()).toEqual({ input: 0, aspirasi: 0, histori: 0 });
  });

  test("batas ukuran foto tepat 8 MB", async () => {
    const kirim = async (ukuran: number) => {
      const isi = new Uint8Array(ukuran);
      isi.set(PNG);
      const foto = new File([isi], "besar.png");
      return (await panggil("POST", "/aspirasi", { cookie: ani, form: form({ foto }) })).status;
    };
    const batas = 8 * 1024 * 1024;
    expect(await kirim(batas)).toBe(201);
    expect(await kirim(batas + 1)).toBe(413);
    expect(await kirim(batas * 2)).toBe(413);
  });

  test("baris baru dari browser dihitung satu karakter", async () => {
    const ket = `${"x".repeat(249)}\n${"y".repeat(250)}`;
    expect(ket).toHaveLength(500);
    const { status } = await panggil("POST", "/aspirasi", {
      cookie: ani,
      form: form({ ket: ket.replace("\n", "\r\n") }),
    });
    expect(status).toBe(201);
    const [baris] = await sql`SELECT ket FROM input_aspirasi`;
    expect(baris?.ket).toBe(ket);
  });

  test("input salah dibalas 400", async () => {
    const salah: IsiForm[] = [
      { id_kategori: null },
      { id_kategori: "abc" },
      { id_kategori: "0" },
      { id_kategori: "99999999999" },
      { id_kategori: "77" },
      { id_ruangan: null },
      { id_ruangan: "Lab RPL" },
      { id_ruangan: "0" },
      { ket: "" },
      { ket: "x".repeat(501) },
      { foto: "bukan file" },
    ];
    for (const ubah of salah) {
      const { status } = await panggil("POST", "/aspirasi", { cookie: ani, form: form(ubah) });
      expect(status).toBe(400);
    }
    const json = await panggil("POST", "/aspirasi", { cookie: ani, json: { ket: "a" } });
    expect(json.status).toBe(400);
    expect(await jumlahBaris()).toEqual({ input: 0, aspirasi: 0, histori: 0 });
  });

  test("kalau histori gagal disimpan, semuanya dibatalkan dan fotonya dihapus", async () => {
    await denganHistoriGagal(async () => {
      const { status, isi } = await panggil("POST", "/aspirasi", {
        cookie: ani,
        form: form({ foto: file(PNG) }),
      });
      expect(status).toBe(500);
      expect(isi).toEqual({ message: "Terjadi kesalahan di server" });
    });
    expect(await jumlahBaris()).toEqual({ input: 0, aspirasi: 0, histori: 0 });
    expect(await daftarFoto()).toEqual([]);
  });

  test("belum login dibalas 401, admin dibalas 403, akun yang sudah dihapus dibalas 401", async () => {
    expect((await panggil("POST", "/aspirasi", { form: form() })).status).toBe(401);
    expect((await panggil("POST", "/aspirasi", { cookie: admin, form: form() })).status).toBe(403);
    const terhapus = await cookieLogin("siswa", "0099");
    expect((await panggil("POST", "/aspirasi", { cookie: terhapus, form: form() })).status).toBe(
      401,
    );
  });
});

describe("foto", () => {
  const buka = async (id: number | string, cookie?: string) => {
    const res = await app.request(`/api/v1/aspirasi/${id}/foto`, {
      headers: cookie ? { Cookie: cookie } : {},
    });
    return {
      status: res.status,
      headers: res.headers,
      isi: new Uint8Array(await res.arrayBuffer()),
    };
  };

  test("hanya bisa dibuka pemilik dan admin", async () => {
    await panggil("POST", "/aspirasi", { cookie: ani, form: form({ foto: file(PNG) }) });
    for (const cookie of [ani, admin]) {
      const { status, headers, isi } = await buka(1, cookie);
      expect(status).toBe(200);
      expect(headers.get("Content-Type")).toBe("image/png");
      expect(headers.get("X-Content-Type-Options")).toBe("nosniff");
      expect([...isi]).toEqual(PNG);
    }
    expect((await buka(1, budi)).status).toBe(404);
    expect((await buka(1)).status).toBe(401);
  });

  test("aspirasi tanpa foto, foto yang filenya hilang, dan id yang tidak ada dibalas 404", async () => {
    await panggil("POST", "/aspirasi", { cookie: ani, form: form() });
    await panggil("POST", "/aspirasi", { cookie: ani, form: form({ foto: file(PNG) }) });
    await hapusFolderFoto();
    for (const id of [1, 2, 99, "abc"]) expect((await buka(id, ani)).status).toBe(404);
  });
});

describe("daftar aspirasi", () => {
  // Urutan id: 1 sampai 5. Waktu ditulis dalam UTC, dan sengaja dekat batas hari WIB.
  const DATA = [
    { nis: "0011", kategori: 1, waktu: "2026-11-30T16:59:59Z", status: "Selesai", ruangan: null }, // 30 Nov 23.59 WIB
    { nis: "0011", kategori: 2, waktu: "2026-11-30T17:00:00Z", status: "Menunggu", ruangan: 1 }, // 1 Des 00.00 WIB
    { nis: "0022", kategori: 1, waktu: "2026-12-01T16:59:59Z", status: "Proses", ruangan: 3 }, // 1 Des 23.59 WIB
    { nis: "0022", kategori: 2, waktu: "2026-12-01T17:00:00Z", status: "Menunggu", ruangan: 1 }, // 2 Des 00.00 WIB
    { nis: "0011", kategori: 1, waktu: "2026-12-31T17:00:00Z", status: "Menunggu", ruangan: 1 }, // 1 Jan 00.00 WIB
  ];

  beforeEach(async () => {
    for (const { nis, kategori, waktu, status, ruangan } of DATA) {
      await sql`
        WITH pelaporan AS (
          INSERT INTO input_aspirasi (nis, id_kategori, id_ruangan, lokasi, ket, dibuat_pada)
          VALUES (${nis}, ${kategori}, ${ruangan}, 'Lab', 'Rusak', ${waktu}) RETURNING id_pelaporan
        )
        INSERT INTO aspirasi (id_pelaporan, status) SELECT id_pelaporan, ${status} FROM pelaporan
      `;
    }
  });

  const cariId = async (query: string, cookie = admin, path = "/aspirasi") => {
    const { status, isi } = await panggil("GET", `${path}?${query}`, { cookie });
    expect(status).toBe(200);
    return isi.data.map((baris: { id_aspirasi: number }) => baris.id_aspirasi);
  };

  test("admin melihat semua, dari yang terbaru, tanpa nama file foto dan password", async () => {
    await sql`INSERT INTO dukungan (id_aspirasi, nis) VALUES (5, '0022')`;
    const { isi } = await panggil("GET", "/aspirasi", { cookie: admin });
    expect(isi.meta).toEqual({ total: 5, halaman: 1, per_halaman: 10 });
    expect(isi.data[0]).toEqual({
      id_aspirasi: 5,
      nis: "0011",
      nama_siswa: "Ani",
      kelas: "X RPL",
      id_kategori: 1,
      ket_kategori: "AC",
      id_ruangan: 1,
      nama_ruangan: "Ruang 4",
      label_ruangan: "4",
      lokasi: "Lab",
      ket: "Rusak",
      ada_foto: false,
      dibuat_pada: "2026-12-31T17:00:00.000Z",
      status: "Menunggu",
      feedback: null,
      diperbarui_pada: expect.any(String),
      dinilai_beres_pada: null,
      jumlah_dukungan: 1,
    });
    expect(await cariId("")).toEqual([5, 4, 3, 2, 1]);
  });

  test("aspirasi lama tanpa ruangan tetap tampil dari lokasinya", async () => {
    const { isi } = await panggil("GET", "/aspirasi?status=Selesai", { cookie: admin });
    expect(isi.data[0]).toMatchObject({
      id_ruangan: null,
      nama_ruangan: null,
      label_ruangan: null,
      lokasi: "Lab",
    });
  });

  test("filter tanggal dan bulan memakai batas hari WIB", async () => {
    expect(await cariId("tanggal=2026-12-01")).toEqual([3, 2]);
    expect(await cariId("tanggal=2026-11-30")).toEqual([1]);
    expect(await cariId("bulan=2026-12")).toEqual([4, 3, 2]);
    expect(await cariId("bulan=2027-01")).toEqual([5]);
  });

  test("filter siswa, kategori, ruangan, dan status", async () => {
    expect(await cariId("nis=0022")).toEqual([4, 3]);
    expect(await cariId("id_kategori=2")).toEqual([4, 2]);
    expect(await cariId("id_ruangan=1")).toEqual([5, 4, 2]);
    expect(await cariId("id_ruangan=1&status=Menunggu&nis=0022")).toEqual([4]);
    expect(await cariId("status=Menunggu")).toEqual([5, 4, 2]);
  });

  test("filter bisa digabung, dan filter kosong diabaikan", async () => {
    expect(await cariId("bulan=2026-12&nis=0022&id_kategori=2&status=Menunggu")).toEqual([4]);
    expect(await cariId("tanggal=2026-12-01&bulan=2026-12&nis=0011")).toEqual([2]);
    expect(await cariId("tanggal=2026-12-01&bulan=2026-11")).toEqual([]);
    expect(
      await cariId("tanggal=&bulan=&nis=&id_kategori=&id_ruangan=&status=&halaman="),
    ).toHaveLength(5);
  });

  test("pagination membagi halaman tanpa baris dobel", async () => {
    expect(await cariId("per_halaman=2&halaman=1")).toEqual([5, 4]);
    expect(await cariId("per_halaman=2&halaman=3")).toEqual([1]);
    expect(await cariId("per_halaman=2&halaman=9")).toEqual([]);
    const { isi } = await panggil("GET", "/aspirasi?per_halaman=2&nis=0011", { cookie: admin });
    expect(isi.meta).toEqual({ total: 3, halaman: 1, per_halaman: 2 });
  });

  test("filter yang salah dibalas 400", async () => {
    for (const query of [
      "tanggal=2026-02-30",
      "tanggal=besok",
      "bulan=2026-13",
      "id_kategori=AC",
      "id_ruangan=lab",
      "status=menunggu",
      "nis=%00",
      "halaman=0",
      "halaman=-1",
      "per_halaman=101",
    ]) {
      expect((await panggil("GET", `/aspirasi?${query}`, { cookie: admin })).status).toBe(400);
    }
  });

  test("siswa hanya melihat miliknya, walaupun meminta NIS lain", async () => {
    expect(await cariId("", ani, "/aspirasi/saya")).toEqual([5, 2, 1]);
    expect(await cariId("nis=0022", ani, "/aspirasi/saya")).toEqual([5, 2, 1]);
    expect(await cariId("", budi, "/aspirasi/saya")).toEqual([4, 3]);
  });

  test("belum login dibalas 401, role yang salah dibalas 403", async () => {
    expect((await panggil("GET", "/aspirasi")).status).toBe(401);
    expect((await panggil("GET", "/aspirasi/saya")).status).toBe(401);
    expect((await panggil("GET", "/aspirasi", { cookie: ani })).status).toBe(403);
    expect((await panggil("GET", "/aspirasi/saya", { cookie: admin })).status).toBe(403);
  });
});
