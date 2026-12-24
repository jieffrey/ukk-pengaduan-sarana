import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import type { Status } from "../src/modules/aspirasi/aspirasi.repository";
import { susunDashboard } from "../src/modules/dashboard/dashboard.service";
import { cookieLogin, isiAkunTes, isiRuanganTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const siswa = await cookieLogin("siswa", "0011");
// Selasa, 15 Desember 2026, 12.00 WIB.
const SEKARANG = new Date("2026-12-15T05:00:00Z");

type Isi = {
  dibuat: string;
  status?: Status;
  /** Waktu tiap kali diselesaikan. Lebih dari satu berarti pernah dibuka lagi. */
  selesai?: string[];
  kategori?: number;
  ruangan?: number | null;
};

async function isiAspirasi({
  dibuat,
  status = "Menunggu",
  selesai = [],
  kategori = 1,
  ruangan = 1,
}: Isi) {
  const [baris] = await sql`
    WITH pelaporan AS (
      INSERT INTO input_aspirasi (nis, id_kategori, id_ruangan, lokasi, ket, dibuat_pada)
      VALUES ('0011', ${kategori}, ${ruangan}, 'Lokasi', 'Rusak', ${dibuat}::timestamptz)
      RETURNING id_pelaporan
    )
    INSERT INTO aspirasi (id_pelaporan, status) SELECT id_pelaporan, ${status} FROM pelaporan
    RETURNING id_aspirasi
  `;
  for (const waktu of selesai) {
    await sql`
      INSERT INTO histori_aspirasi (id_aspirasi, id_admin, status, dibuat_pada)
      VALUES (${baris?.id_aspirasi}, 1, 'Selesai', ${waktu}::timestamptz)
    `;
  }
}

beforeEach(async () => {
  await isiAkunTes();
  await isiRuanganTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC'), ('Lampu'), ('Pintu')`;
});

describe("GET /dashboard", () => {
  test("tanpa aspirasi, semuanya 0 atau kosong", async () => {
    // Dibandingkan sebagai JSON, yaitu bentuk yang diterima browser.
    const hasil = JSON.parse(JSON.stringify(await susunDashboard(SEKARANG, 3)));
    expect(hasil).toEqual({
      bulan: "2026-12",
      menunggu: 0,
      proses: 0,
      menunggu_terlama: null,
      selesai_minggu_ini: 0,
      masuk_bulan_ini: 0,
      selesai_bulan_ini: 0,
      rata_rata_hari: { bulan_ini: null, bulan_lalu: null },
      per_bulan: [
        { bulan: "2026-10", masuk: 0, selesai: 0 },
        { bulan: "2026-11", masuk: 0, selesai: 0 },
        { bulan: "2026-12", masuk: 0, selesai: 0 },
      ],
      per_kategori: [
        { id_kategori: 1, ket_kategori: "AC", jumlah: 0 },
        { id_kategori: 2, ket_kategori: "Lampu", jumlah: 0 },
        { id_kategori: 3, ket_kategori: "Pintu", jumlah: 0 },
      ],
      ruangan_tersering: [],
      terbaru: [],
    });
  });

  test("Menunggu dan Proses dihitung dari bulan apa pun, dengan yang paling lama", async () => {
    await isiAspirasi({ dibuat: "2026-01-05T03:00:00Z", status: "Proses" });
    await isiAspirasi({ dibuat: "2026-12-14T17:30:00Z" }); // 15 Desember 00.30 WIB
    await isiAspirasi({ dibuat: "2026-11-04T16:59:59Z", ruangan: 3 }); // 4 November 23.59 WIB
    await isiAspirasi({ dibuat: "2026-01-01T03:00:00Z", status: "Selesai" });

    const hasil = await susunDashboard(SEKARANG, 3);
    expect([hasil.menunggu, hasil.proses]).toEqual([2, 1]);
    expect(hasil.menunggu_terlama).toEqual({
      id_aspirasi: 3,
      nama_ruangan: "Lab RPL",
      lokasi: "Lokasi",
      hari: 41,
    });
  });

  test("rata-rata lama penyelesaian dihitung sampai terakhir kali Selesai", async () => {
    // Bulan ini: 2 hari, dan 5 hari karena sempat dibuka lagi. Rata-ratanya 3,5 hari.
    await isiAspirasi({
      dibuat: "2026-12-01T03:00:00Z",
      status: "Selesai",
      selesai: ["2026-12-03T03:00:00Z"],
    });
    await isiAspirasi({
      dibuat: "2026-11-28T03:00:00Z",
      status: "Selesai",
      selesai: ["2026-11-29T03:00:00Z", "2026-12-03T03:00:00Z"],
    });
    // Bulan lalu: 6 jam, dibulatkan jadi 0,3 hari.
    await isiAspirasi({
      dibuat: "2026-11-10T00:00:00Z",
      status: "Selesai",
      selesai: ["2026-11-10T06:00:00Z"],
    });
    // Pernah Selesai, tapi dibuka lagi. Tidak ikut dihitung.
    await isiAspirasi({ dibuat: "2026-12-01T03:00:00Z", selesai: ["2026-12-02T03:00:00Z"] });

    const hasil = await susunDashboard(SEKARANG, 3);
    expect(hasil.rata_rata_hari).toEqual({ bulan_ini: 3.5, bulan_lalu: 0.3 });
    expect([hasil.masuk_bulan_ini, hasil.selesai_bulan_ini]).toEqual([2, 2]);
    expect(hasil.per_bulan).toEqual([
      { bulan: "2026-10", masuk: 0, selesai: 0 },
      { bulan: "2026-11", masuk: 2, selesai: 1 },
      { bulan: "2026-12", masuk: 2, selesai: 2 },
    ]);
  });

  test("batas bulan memakai WIB, untuk yang masuk dan yang selesai", async () => {
    await isiAspirasi({
      dibuat: "2026-11-30T16:59:59Z", // 30 November 23.59.59 WIB
      status: "Selesai",
      selesai: ["2026-11-30T17:00:00Z"], // 1 Desember 00.00 WIB
    });
    const { per_bulan } = await susunDashboard(SEKARANG, 3);
    expect(per_bulan.slice(1)).toEqual([
      { bulan: "2026-11", masuk: 1, selesai: 0 },
      { bulan: "2026-12", masuk: 0, selesai: 1 },
    ]);
  });

  test("minggu ini mulai Senin 00.00 WIB", async () => {
    // Senin, 14 Desember 2026 mulai pada 13 Desember 17.00 UTC.
    for (const waktu of ["2026-12-13T16:59:59Z", "2026-12-13T17:00:00Z", "2026-12-15T04:00:00Z"]) {
      await isiAspirasi({ dibuat: "2026-12-01T03:00:00Z", status: "Selesai", selesai: [waktu] });
    }
    expect((await susunDashboard(SEKARANG, 3)).selesai_minggu_ini).toBe(2);
  });

  test("3 dan 6 bulan mengubah tren, kategori, dan ruangan, tapi tidak mengubah angka bulan ini", async () => {
    await isiAspirasi({ dibuat: "2026-08-01T03:00:00Z", kategori: 2, ruangan: 3 });
    await isiAspirasi({ dibuat: "2026-08-02T03:00:00Z", kategori: 2, ruangan: 3 });
    await isiAspirasi({ dibuat: "2026-12-02T03:00:00Z" });
    await isiAspirasi({ dibuat: "2026-12-03T03:00:00Z", ruangan: null });

    const enam = await susunDashboard(SEKARANG, 6);
    expect(enam.per_bulan.map(({ bulan, masuk }) => [bulan, masuk])).toEqual([
      ["2026-07", 0],
      ["2026-08", 2],
      ["2026-09", 0],
      ["2026-10", 0],
      ["2026-11", 0],
      ["2026-12", 2],
    ]);
    expect(enam.per_kategori.map((baris) => [baris.ket_kategori, baris.jumlah])).toEqual([
      ["AC", 2],
      ["Lampu", 2],
      ["Pintu", 0],
    ]);
    expect([...enam.ruangan_tersering]).toEqual([
      { id_ruangan: 3, nama: "Lab RPL", jumlah: 2 },
      { id_ruangan: 1, nama: "Ruang 4", jumlah: 1 },
    ]);

    const tiga = await susunDashboard(SEKARANG, 3);
    expect(tiga.per_kategori[1]).toMatchObject({ ket_kategori: "Lampu", jumlah: 0 });
    expect(tiga.ruangan_tersering).toHaveLength(1);
    expect([tiga.menunggu, tiga.masuk_bulan_ini]).toEqual([enam.menunggu, enam.masuk_bulan_ini]);
  });

  test("lima aspirasi terbaru dan lima ruangan tersering", async () => {
    await sql`
      INSERT INTO ruangan (id_gedung, lantai, sisi, urutan, nama, label)
      SELECT 1, 2, 'bawah', nomor, 'Ruang ' || nomor * 10, nomor * 10 FROM generate_series(1, 5) nomor
    `;
    for (const ruangan of [4, 5, 6, 7, 8, 8, 1]) {
      await isiAspirasi({ dibuat: `2026-12-0${ruangan}T03:00:00Z`, ruangan });
    }
    const hasil = await susunDashboard(SEKARANG, 3);
    expect(hasil.terbaru.map((baris) => baris.id_ruangan)).toEqual([8, 8, 7, 6, 5]);
    expect(hasil.ruangan_tersering.map((baris) => baris.id_ruangan)).toEqual([8, 1, 4, 5, 6]);
  });

  test("bulan_terakhir hanya 3 atau 6, bawaannya 6", async () => {
    const jumlah = async (query: string) => {
      const { status, isi } = await panggil("GET", `/dashboard${query}`, { cookie: admin });
      return status === 200 ? isi.data.per_bulan.length : status;
    };
    expect(await jumlah("")).toBe(6);
    expect(await jumlah("?bulan_terakhir=3")).toBe(3);
    for (const nilai of ["1", "12", "abc", "3.0"]) {
      expect(await jumlah(`?bulan_terakhir=${nilai}`)).toBe(400);
    }
  });
});

describe("GET /dashboard/laporan", () => {
  const laporan = (query: string, cookie: string | undefined = admin) =>
    panggil("GET", `/dashboard/laporan?${query}`, { cookie });

  test("berisi angka, rincian, dan daftar aspirasi bulan itu", async () => {
    await isiAspirasi({ dibuat: "2026-11-02T03:00:00Z", kategori: 2, status: "Proses" });
    await isiAspirasi({
      dibuat: "2026-11-03T03:00:00Z",
      status: "Selesai",
      selesai: ["2026-11-05T15:00:00Z"],
    });
    await isiAspirasi({ dibuat: "2026-12-01T03:00:00Z" });

    const { status, isi } = await laporan("bulan=2026-11");
    expect(status).toBe(200);
    expect(isi.data).toMatchObject({
      bulan: "2026-11",
      masuk: 2,
      selesai: 1,
      rata_rata_hari: 2.5,
      per_status: [
        { status: "Menunggu", jumlah: 0 },
        { status: "Proses", jumlah: 1 },
        { status: "Selesai", jumlah: 1 },
      ],
    });
    expect(isi.data.per_kategori).toHaveLength(3);
    expect(isi.data.aspirasi.map((baris: { id_aspirasi: number }) => baris.id_aspirasi)).toEqual([
      2, 1,
    ]);
  });

  test("bulan tanpa aspirasi tetap bisa dibuka", async () => {
    const { isi } = await laporan("bulan=2020-01");
    expect(isi.data).toMatchObject({ masuk: 0, selesai: 0, rata_rata_hari: null, aspirasi: [] });
  });

  test("bulan yang kosong atau salah dibalas 400", async () => {
    for (const query of ["", "bulan=", "bulan=2026-13", "bulan=2026", "bulan=2026-12-01"]) {
      expect((await laporan(query)).status).toBe(400);
    }
  });
});

test("belum login 401, siswa 403", async () => {
  for (const path of ["/dashboard", "/dashboard/laporan?bulan=2026-12"]) {
    expect((await panggil("GET", path)).status).toBe(401);
    expect((await panggil("GET", path, { cookie: siswa })).status).toBe(403);
  }
});
