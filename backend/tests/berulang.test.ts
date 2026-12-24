import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import { cookieLogin, isiAkunTes, isiRuanganTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const ani = await cookieLogin("siswa", "0011");

const AC = 1;
const LAMPU = 2;
const LAINNYA = 3;

/** Menyimpan laporan Ani yang dikirim pada waktu tertentu. Output: id_aspirasi. */
async function lapor(dibuatPada: string, idRuangan: number | null = 1, idKategori = AC) {
  const [baris] = await sql<{ id_aspirasi: number }[]>`
    WITH pelaporan AS (
      INSERT INTO input_aspirasi (nis, id_kategori, id_ruangan, lokasi, ket, dibuat_pada)
      VALUES ('0011', ${idKategori}, ${idRuangan}, 'Ruang 4', 'Rusak', ${dibuatPada})
      RETURNING id_pelaporan
    )
    INSERT INTO aspirasi (id_pelaporan, status) SELECT id_pelaporan, 'Selesai' FROM pelaporan
    RETURNING id_aspirasi
  `;
  return baris?.id_aspirasi ?? 0;
}

async function jumlahBerulang(id: number): Promise<number> {
  const { status, isi } = await panggil("GET", `/aspirasi/${id}`, { cookie: admin });
  expect(status).toBe(200);
  return isi.data.jumlah_berulang;
}

beforeEach(async () => {
  await isiAkunTes();
  await isiRuanganTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC'), ('Lampu'), ('Lainnya')`;
});

describe("laporan berulang", () => {
  test("tepat 6 bulan masih dihitung, lebih dari itu tidak", async () => {
    await lapor("2026-06-05T07:59:00+07:00");
    await lapor("2026-06-05T08:00:00+07:00");
    const terakhir = await lapor("2026-12-05T08:00:00+07:00");
    expect(await jumlahBerulang(terakhir)).toBe(2);
  });

  test("laporan yang datang sesudahnya tidak dihitung", async () => {
    const pertama = await lapor("2026-11-01T08:00:00+07:00");
    const kedua = await lapor("2026-12-01T08:00:00+07:00");
    expect(await jumlahBerulang(pertama)).toBe(1);
    expect(await jumlahBerulang(kedua)).toBe(2);
  });

  test("ruangan lain dan kategori lain tidak dihitung", async () => {
    await lapor("2026-11-01T08:00:00+07:00", 3);
    await lapor("2026-11-02T08:00:00+07:00", 1, LAMPU);
    const terakhir = await lapor("2026-12-01T08:00:00+07:00");
    expect(await jumlahBerulang(terakhir)).toBe(1);
  });

  test("kategori Lainnya dan laporan lama tanpa ruangan selalu 1", async () => {
    await lapor("2026-11-01T08:00:00+07:00", 1, LAINNYA);
    await lapor("2026-11-01T08:00:00+07:00", null);
    expect(await jumlahBerulang(await lapor("2026-12-01T08:00:00+07:00", 1, LAINNYA))).toBe(1);
    expect(await jumlahBerulang(await lapor("2026-12-01T08:00:00+07:00", null))).toBe(1);
  });

  test("siswa tidak menerima jumlahnya, walaupun laporannya sendiri", async () => {
    const id = await lapor("2026-12-01T08:00:00+07:00");
    const { status, isi } = await panggil("GET", `/aspirasi/${id}`, { cookie: ani });
    expect(status).toBe(200);
    expect(isi.data).not.toHaveProperty("jumlah_berulang");
  });
});
