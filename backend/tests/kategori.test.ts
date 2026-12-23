import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import { cookieLogin, isiAkunTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const siswa = await cookieLogin("siswa", "0011");

beforeEach(async () => {
  await isiAkunTes();
  await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC'), ('Lampu')`;
});

describe("kategori", () => {
  test("daftar kategori bisa dibuka siswa dan admin", async () => {
    for (const cookie of [siswa, admin]) {
      const { status, isi } = await panggil("GET", "/kategori", { cookie });
      expect(status).toBe(200);
      expect(isi.data).toEqual([
        { id_kategori: 1, ket_kategori: "AC" },
        { id_kategori: 2, ket_kategori: "Lampu" },
      ]);
    }
  });

  test("admin menambah, mengubah, dan menghapus kategori", async () => {
    const tambah = await panggil("POST", "/kategori", {
      cookie: admin,
      json: { ket_kategori: "  Papan Tulis " },
    });
    expect(tambah.status).toBe(201);
    expect(tambah.isi.data).toEqual({ id_kategori: 3, ket_kategori: "Papan Tulis" });

    const ubah = await panggil("PUT", "/kategori/3", {
      cookie: admin,
      json: { ket_kategori: "Papan" },
    });
    expect(ubah.isi.data).toEqual({ id_kategori: 3, ket_kategori: "Papan" });

    expect((await panggil("DELETE", "/kategori/3", { cookie: admin })).status).toBe(200);
    expect((await panggil("GET", "/kategori", { cookie: admin })).isi.data).toHaveLength(2);
  });

  test("nama dobel dibalas 409", async () => {
    const json = { ket_kategori: "AC" };
    const tambah = await panggil("POST", "/kategori", { cookie: admin, json });
    const ubah = await panggil("PUT", "/kategori/2", { cookie: admin, json });
    expect([tambah.status, ubah.status]).toEqual([409, 409]);
    expect(tambah.isi.message).toBe('Kategori "AC" sudah ada');
  });

  test("kategori yang dipakai aspirasi tidak bisa dihapus", async () => {
    await sql`INSERT INTO input_aspirasi (nis, id_kategori, lokasi, ket) VALUES ('0011', 1, 'a', 'b')`;
    const { status, isi } = await panggil("DELETE", "/kategori/1", { cookie: admin });
    expect(status).toBe(409);
    expect(isi.message).toContain("masih dipakai");
  });

  test("input salah dibalas 400", async () => {
    for (const ket_kategori of ["", "   ", 5, null, "x".repeat(31), "a\0b"]) {
      const { status } = await panggil("POST", "/kategori", {
        cookie: admin,
        json: { ket_kategori },
      });
      expect(status).toBe(400);
    }
  });

  test("id yang tidak ada atau tidak masuk akal dibalas 404", async () => {
    for (const id of ["99", "abc", "-1", "99999999999999"]) {
      const { status } = await panggil("DELETE", `/kategori/${id}`, { cookie: admin });
      expect(status).toBe(404);
    }
    const ubah = await panggil("PUT", "/kategori/99", {
      cookie: admin,
      json: { ket_kategori: "X" },
    });
    expect(ubah.status).toBe(404);
  });

  test("belum login dibalas 401, siswa yang mengubah dibalas 403", async () => {
    const json = { ket_kategori: "Baru" };
    expect((await panggil("GET", "/kategori")).status).toBe(401);
    expect((await panggil("POST", "/kategori", { json })).status).toBe(401);
    for (const [method, path] of [
      ["POST", "/kategori"],
      ["PUT", "/kategori/1"],
      ["DELETE", "/kategori/1"],
    ] as const) {
      expect((await panggil(method, path, { cookie: siswa, json })).status).toBe(403);
    }
  });
});
