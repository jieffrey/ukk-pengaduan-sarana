import { beforeEach, describe, expect, test } from "bun:test";
import type { PostgresError } from "postgres";
import { sql } from "../src/db/client";
import { jalankanMigrasi } from "../src/db/migrate";
import { isiDataDemo, waktuDemo } from "../src/db/seed";
import { kosongkanDatabase } from "./bantu";

describe("migrasi", () => {
  test("mencatat file yang sudah jalan dan tidak menjalankannya lagi", async () => {
    const tercatat = await sql`SELECT nama_file FROM migrasi ORDER BY nama_file`;
    expect(tercatat.map((baris) => baris.nama_file)).toContain("001_init.sql");
    expect(await jalankanMigrasi(sql)).toEqual([]);
  });

  test("NIS menyimpan nol di depan dan menolak selain angka", async () => {
    await kosongkanDatabase();
    const [siswa] = await sql`
      INSERT INTO siswa (nis, nama, kelas, password) VALUES ('0012', 'Tes', 'X', 'x') RETURNING nis
    `;
    expect(siswa?.nis).toBe("0012");
    // Error ditangkap dulu, karena expect().rejects di Bun menggantung untuk query yang masih jalan.
    const error = await sql`
      INSERT INTO siswa (nis, nama, kelas, password) VALUES ('12a', 'Tes', 'X', 'x')
    `.catch((e: PostgresError) => e);
    expect(error).toMatchObject({ code: "23514", constraint_name: "siswa_nis_check" });
  });
});

describe("seed", () => {
  beforeEach(kosongkanDatabase);

  test("mengisi data demo sesuai jumlahnya", async () => {
    expect(await isiDataDemo(sql)).toBe(15);
    const [jumlah] = await sql`
      SELECT
        (SELECT count(*) FROM admin)::int AS admin,
        (SELECT count(*) FROM siswa)::int AS siswa,
        (SELECT count(*) FROM kategori)::int AS kategori,
        (SELECT count(*) FROM input_aspirasi)::int AS input_aspirasi,
        (SELECT count(*) FROM aspirasi)::int AS aspirasi,
        (SELECT count(DISTINCT status) FROM aspirasi)::int AS macam_status,
        (SELECT count(DISTINCT to_char(dibuat_pada AT TIME ZONE 'Asia/Jakarta', 'YYYY-MM'))
          FROM input_aspirasi)::int AS bulan
    `;
    expect(jumlah).toEqual({
      admin: 1,
      siswa: 5,
      kategori: 5,
      input_aspirasi: 15,
      aspirasi: 15,
      macam_status: 3,
      bulan: 2,
    });
  });

  test("status dan feedback sama dengan histori terakhirnya", async () => {
    await isiDataDemo(sql);
    const beda = await sql`
      SELECT a.id_aspirasi
      FROM aspirasi a
      JOIN LATERAL (
        SELECT status, dibuat_pada FROM histori_aspirasi
        WHERE id_aspirasi = a.id_aspirasi ORDER BY dibuat_pada DESC, id_histori DESC LIMIT 1
      ) h ON true
      WHERE h.status <> a.status OR h.dibuat_pada <> a.diperbarui_pada
        OR (a.status = 'Selesai' AND a.feedback IS NULL)
    `;
    expect(beda.length).toBe(0);
  });

  test("dijalankan dua kali tidak menggandakan atau mengubah data", async () => {
    await isiDataDemo(sql);
    const [sebelum] = await sql`SELECT password FROM admin`;
    expect(await isiDataDemo(sql)).toBe(0);
    const [sesudah] =
      await sql`SELECT password, (SELECT count(*)::int FROM aspirasi) AS n FROM admin`;
    expect(sesudah?.n).toBe(15);
    expect(sesudah?.password).toBe(sebelum?.password);
  });

  test("password disimpan sebagai hash", async () => {
    await isiDataDemo(sql);
    const [admin] = await sql<{ password: string }[]>`SELECT password FROM admin`;
    expect(admin?.password).not.toContain("admin123");
    expect(await Bun.password.verify("admin123", admin?.password ?? "")).toBe(true);
  });
});

describe("waktuDemo", () => {
  test("bulan lalu dari Januari jatuh di Desember tahun sebelumnya", () => {
    const sekarang = new Date("2027-01-15T05:00:00Z");
    expect(waktuDemo("lalu", 1, 8, sekarang).toISOString()).toBe("2026-12-31T01:00:00.000Z");
  });

  test("tidak pernah di masa depan, walaupun seed dijalankan pagi di tanggal 1", () => {
    // 1 Desember 2026 pukul 06.00 WIB, masih 30 November di UTC.
    const sekarang = new Date("2026-11-30T23:00:00Z");
    expect(waktuDemo("ini", 0.9, 8, sekarang)).toEqual(sekarang);
    expect(waktuDemo("lalu", 0, 8, sekarang).toISOString()).toBe("2026-11-01T01:00:00.000Z");
  });
});
