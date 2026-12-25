import { beforeEach, describe, expect, test } from "bun:test";
import type { PostgresError } from "postgres";
import { sql } from "../src/db/client";
import { jalankanMigrasi } from "../src/db/migrate";
import { LOKASI_LAMA } from "../src/db/ruangan-demo";
import { isiDataDemo, waktuDemo } from "../src/db/seed";
import { isiRuanganTes, kosongkanDatabase } from "./bantu";

describe("migrasi", () => {
  test("mencatat file yang sudah jalan dan tidak menjalankannya lagi", async () => {
    const tercatat = await sql`SELECT nama_file FROM migrasi ORDER BY nama_file`;
    expect(tercatat.map((baris) => baris.nama_file)).toEqual([
      "001_init.sql",
      "002_ruangan.sql",
      "003_panel.sql",
    ]);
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

  test("kartu siswa harus rapi, tidak dobel, dan boleh kosong", async () => {
    await kosongkanDatabase();
    await sql`
      INSERT INTO siswa (nis, nama, kelas, password, uid_kartu)
      VALUES ('1', 'A', 'X', 'x', '01:02:03:04'), ('2', 'B', 'X', 'x', NULL), ('3', 'C', 'X', 'x', NULL)
    `;
    const ubah = (uid: string) =>
      sql`UPDATE siswa SET uid_kartu = ${uid} WHERE nis = '2'`.catch((e: PostgresError) => e);

    for (const uid of ["", "01020304", "0a:1b:2c:3d", "01:02:03", "01:02:03:04:", "01:02:03:0G"]) {
      expect(await ubah(uid)).toMatchObject({
        code: "23514",
        constraint_name: "siswa_uid_kartu_check",
      });
    }
    expect(await ubah("01:02:03:04")).toMatchObject({
      code: "23505",
      constraint_name: "siswa_uid_kartu_key",
    });
    // Kartu berisi 4, 7, atau 10 byte.
    for (const uid of ["0A:1B:2C:3D", "04:A2:2B:11:22:33:44", "01:02:03:04:05:06:07:08:09:0A"]) {
      expect(await ubah(uid)).toMatchObject({ count: 1 });
    }
  });

  test("satu ruangan satu panel, dan panelnya ikut terhapus bersama ruangannya", async () => {
    await kosongkanDatabase();
    await isiRuanganTes();
    const pasang = (hash: string) =>
      sql`INSERT INTO perangkat (id_ruangan, kunci_hash) VALUES (1, ${hash.repeat(64)})`;

    await pasang("a");
    expect(await pasang("b").catch((e: PostgresError) => e)).toMatchObject({
      code: "23505",
      constraint_name: "perangkat_id_ruangan_key",
    });
    await sql`DELETE FROM ruangan WHERE id_ruangan = 1`;
    expect(await sql`SELECT * FROM perangkat`).toHaveLength(0);
  });

  test("hanya aspirasi Selesai yang bisa dinilai beres", async () => {
    await kosongkanDatabase();
    await isiDataDemo(sql);
    const error = await sql`
      UPDATE aspirasi SET dinilai_beres_pada = now() WHERE status = 'Proses'
    `.catch((e: PostgresError) => e);
    expect(error).toMatchObject({ code: "23514", constraint_name: "dinilai_setelah_selesai" });
  });
});

describe("seed", () => {
  beforeEach(kosongkanDatabase);

  test("mengisi data demo sesuai jumlahnya", async () => {
    expect(await isiDataDemo(sql)).toEqual({ ditambah: 15, ditautkan: 0 });
    const [jumlah] = await sql`
      SELECT
        (SELECT count(*) FROM gedung)::int AS gedung,
        (SELECT count(*) FROM ruangan WHERE nama IS NOT NULL)::int AS ruangan,
        (SELECT count(*) FROM ruangan WHERE nama IS NULL)::int AS lorong,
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
      gedung: 2,
      ruangan: 46,
      lorong: 6,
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
    expect(await isiDataDemo(sql)).toEqual({ ditambah: 0, ditautkan: 0 });
    const [sesudah] =
      await sql`SELECT password, (SELECT count(*)::int FROM aspirasi) AS n FROM admin`;
    expect(sesudah?.n).toBe(15);
    expect(sesudah?.password).toBe(sebelum?.password);
  });

  test("ruangan demo: urutan tiap sisi berurutan, dan tempat terbuka ditandai datar", async () => {
    await isiDataDemo(sql);
    const [ruang4] = await sql`
      SELECT g.nama AS gedung, r.lantai, r.sisi, r.urutan, r.nama, r.label, r.datar
      FROM ruangan r JOIN gedung g USING (id_gedung) WHERE r.nama = 'Ruang 4'
    `;
    expect(ruang4).toEqual({
      gedung: "Gedung 1",
      lantai: 1,
      sisi: "bawah",
      urutan: 4,
      nama: "Ruang 4",
      label: "4",
      datar: false,
    });
    const datar = await sql`SELECT nama FROM ruangan WHERE datar ORDER BY nama`;
    expect(datar.map((baris) => baris.nama)).toEqual(["Halaman", "Lapangan", "Parkir"]);
  });

  test("ruangan yang diubah admin tidak tertimpa", async () => {
    await isiDataDemo(sql);
    await sql`UPDATE ruangan SET nama = 'Lab Bahasa' WHERE nama = 'Ruang 1'`;
    await sql`DELETE FROM ruangan WHERE nama = 'Ruang 2'`;
    await isiDataDemo(sql);
    const [hasil] = await sql`
      SELECT count(*)::int AS jumlah, bool_or(nama = 'Lab Bahasa') AS ada_lab_bahasa FROM ruangan
    `;
    expect(hasil).toEqual({ jumlah: 51, ada_lab_bahasa: true });
  });

  test("semua aspirasi demo punya ruangan, dan lokasinya ditulis dari ruangan itu", async () => {
    await isiDataDemo(sql);
    const [aspirasi] = await sql`
      SELECT i.lokasi FROM input_aspirasi i JOIN ruangan r USING (id_ruangan)
      WHERE r.nama = 'Ruang 4'
    `;
    expect(aspirasi?.lokasi).toBe("Ruang 4, Gedung 1 lantai 1");
    const [kosong] = await sql`
      SELECT count(*)::int AS jumlah FROM input_aspirasi WHERE id_ruangan IS NULL
    `;
    expect(kosong?.jumlah).toBe(0);
  });

  test("dukungan bukan dari pemiliknya, dan hanya satu yang Selesai belum dinilai", async () => {
    await isiDataDemo(sql);
    const [hasil] = await sql`
      SELECT
        (SELECT count(*) FROM dukungan)::int AS dukungan,
        (SELECT count(*) FROM dukungan d JOIN aspirasi a USING (id_aspirasi)
          JOIN input_aspirasi i USING (id_pelaporan) WHERE i.nis = d.nis)::int AS dari_pemilik,
        (SELECT count(*) FROM aspirasi
          WHERE status = 'Selesai' AND dinilai_beres_pada IS NULL)::int AS belum_dinilai
    `;
    expect(hasil).toEqual({ dukungan: 18, dari_pemilik: 0, belum_dinilai: 1 });
  });

  test("kartu demo sama dengan kartu di simulasi, dan tidak menimpa kartu dari admin", async () => {
    await isiDataDemo(sql);
    const kartu = () =>
      sql`SELECT nama, uid_kartu FROM siswa WHERE uid_kartu IS NOT NULL ORDER BY nis`;
    expect([...(await kartu())]).toEqual([
      { nama: "Adi Pratama", uid_kartu: "01:02:03:04" },
      { nama: "Bunga Lestari", uid_kartu: "11:22:33:44" },
    ]);

    // Admin menghapus kartu Adi, lalu seed dijalankan lagi.
    await sql`UPDATE siswa SET uid_kartu = NULL WHERE nama = 'Adi Pratama'`;
    await isiDataDemo(sql);
    expect([...(await kartu())]).toEqual([{ nama: "Bunga Lestari", uid_kartu: "11:22:33:44" }]);
  });

  test("password disimpan sebagai hash", async () => {
    await isiDataDemo(sql);
    const [admin] = await sql<{ password: string }[]>`SELECT password FROM admin`;
    expect(admin?.password).not.toContain("admin123");
    expect(await Bun.password.verify("admin123", admin?.password ?? "")).toBe(true);
  });
});

describe("seed di database berisi demo versi lama", () => {
  beforeEach(async () => {
    await kosongkanDatabase();
    await isiDataDemo(sql);
    // Mengembalikan keadaan sebelum ada ruangan: lokasi masih teks bebas.
    await sql`TRUNCATE dukungan`;
    await sql`UPDATE siswa SET uid_kartu = NULL`;
    await sql`UPDATE aspirasi SET dinilai_beres_pada = NULL`;
    for (const [lama, nama] of Object.entries(LOKASI_LAMA)) {
      await sql`
        UPDATE input_aspirasi SET lokasi = ${lama}, id_ruangan = NULL
        WHERE id_ruangan = (SELECT id_ruangan FROM ruangan WHERE nama = ${nama})
      `;
    }
    await sql`
      UPDATE input_aspirasi SET lokasi = 'Koridor lantai 1', id_ruangan = NULL
      WHERE ket = 'Lampu berkedip terus.'
    `;
    await sql`DELETE FROM ruangan`;
    await sql`DELETE FROM gedung`;
  });

  test("menautkan lokasi yang cocok, dan membiarkan yang tidak dikenal", async () => {
    expect(await isiDataDemo(sql)).toEqual({ ditambah: 0, ditautkan: 14 });
    const [remote] = await sql`
      SELECT i.lokasi, r.nama FROM input_aspirasi i JOIN ruangan r USING (id_ruangan)
      WHERE i.ket LIKE 'Remote AC%'
    `;
    expect(remote).toEqual({ lokasi: "Lab RPL, Gedung 1 lantai 3", nama: "Lab RPL" });
    const tanpaRuangan = await sql`SELECT lokasi FROM input_aspirasi WHERE id_ruangan IS NULL`;
    expect(tanpaRuangan.map((baris) => baris.lokasi)).toEqual(["Koridor lantai 1"]);
  });

  test("kartu, dukungan, dan penilaian demo ikut terisi, sekali saja", async () => {
    await isiDataDemo(sql);
    const [siswa] = await sql`SELECT count(uid_kartu)::int AS punya_kartu FROM siswa`;
    expect(siswa?.punya_kartu).toBe(2);
    const jumlah = async () => (await sql`SELECT count(*)::int AS n FROM dukungan`)[0]?.n;
    expect(await jumlah()).toBe(18);
    // Siswa membatalkan dukungannya, lalu seed dijalankan lagi.
    await sql`DELETE FROM dukungan WHERE nis = '0051234505'`;
    expect(await isiDataDemo(sql)).toEqual({ ditambah: 0, ditautkan: 0 });
    expect(await jumlah()).toBe(13);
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
