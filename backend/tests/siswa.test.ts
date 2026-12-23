import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import { cookieLogin, isiAkunTes, PASSWORD_TES, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const siswa = await cookieLogin("siswa", "0011");
const DATA_BARU = { nis: "0033", nama: "Cici", kelas: "X TKJ", password: "password33" };

beforeEach(isiAkunTes);

describe("siswa", () => {
  test("daftar siswa tidak membawa password", async () => {
    const { status, isi } = await panggil("GET", "/siswa", { cookie: admin });
    expect(status).toBe(200);
    expect(isi.data).toEqual([
      { nis: "0011", nama: "Ani", kelas: "X RPL" },
      { nis: "0022", nama: "Budi", kelas: "XI TKJ" },
    ]);
  });

  test("pencarian mencocokkan NIS, nama, dan kelas, dan tanda % bukan wildcard", async () => {
    const cari = async (kata: string) => {
      const { isi } = await panggil("GET", `/siswa?cari=${encodeURIComponent(kata)}`, {
        cookie: admin,
      });
      return isi.data.map((s: { nis: string }) => s.nis);
    };
    expect(await cari("0022")).toEqual(["0022"]);
    expect(await cari("ani")).toEqual(["0011"]);
    expect(await cari("tkj")).toEqual(["0022"]);
    expect(await cari("%")).toEqual([]);
    expect(await cari("'; DROP TABLE siswa; --")).toEqual([]);
  });

  test("siswa baru bisa langsung login", async () => {
    const { status, isi } = await panggil("POST", "/siswa", { cookie: admin, json: DATA_BARU });
    expect(status).toBe(201);
    expect(isi.data).toEqual({ nis: "0033", nama: "Cici", kelas: "X TKJ" });

    const login = await panggil("POST", "/auth/login/siswa", {
      json: { nis: "0033", password: "password33" },
    });
    expect(login.status).toBe(200);
  });

  test("mengubah siswa tanpa password mempertahankan password lama", async () => {
    const login = async (password: string) =>
      (await panggil("POST", "/auth/login/siswa", { json: { nis: "0011", password } })).status;

    const json = { nama: "Ani Baru", kelas: "XI RPL" };
    const tanpaPassword = await panggil("PUT", "/siswa/0011", { cookie: admin, json });
    expect(tanpaPassword.isi.data).toEqual({ nis: "0011", nama: "Ani Baru", kelas: "XI RPL" });
    expect(await login(PASSWORD_TES)).toBe(200);

    await panggil("PUT", "/siswa/0011", {
      cookie: admin,
      json: { ...json, password: "gantibaru" },
    });
    expect(await login(PASSWORD_TES)).toBe(401);
    expect(await login("gantibaru")).toBe(200);
  });

  test("siswa tanpa aspirasi bisa dihapus, yang punya aspirasi dibalas 409", async () => {
    await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC')`;
    await sql`INSERT INTO input_aspirasi (nis, id_kategori, lokasi, ket) VALUES ('0011', 1, 'a', 'b')`;
    expect((await panggil("DELETE", "/siswa/0022", { cookie: admin })).status).toBe(200);
    const ditolak = await panggil("DELETE", "/siswa/0011", { cookie: admin });
    expect(ditolak.status).toBe(409);
    expect(ditolak.isi.message).toContain("punya aspirasi");
  });

  test("NIS dobel dibalas 409, NIS tidak ada dibalas 404", async () => {
    const dobel = await panggil("POST", "/siswa", {
      cookie: admin,
      json: { ...DATA_BARU, nis: "0011" },
    });
    expect(dobel.status).toBe(409);
    const json = { nama: "X", kelas: "X" };
    expect((await panggil("PUT", "/siswa/9999", { cookie: admin, json })).status).toBe(404);
    expect((await panggil("DELETE", "/siswa/9999", { cookie: admin })).status).toBe(404);
  });

  test("input salah dibalas 400", async () => {
    const salah = [
      { nis: "" },
      { nis: "12a" },
      { nis: "12345678901" },
      { nis: 33 },
      { nama: "" },
      { nama: "x".repeat(101) },
      { kelas: "x".repeat(11) },
      { password: "pendek" },
      { password: undefined },
    ];
    for (const bagian of salah) {
      const json = { ...DATA_BARU, ...bagian };
      expect((await panggil("POST", "/siswa", { cookie: admin, json })).status).toBe(400);
    }
  });

  test("karakter NUL ditolak, tidak sampai membuat server error", async () => {
    const json = { nama: "X", kelas: "X" };
    expect((await panggil("GET", "/siswa?cari=%00", { cookie: admin })).status).toBe(400);
    expect((await panggil("PUT", "/siswa/%00", { cookie: admin, json })).status).toBe(404);
    expect((await panggil("DELETE", "/siswa/%00", { cookie: admin })).status).toBe(404);
  });

  test("belum login dibalas 401, siswa dibalas 403", async () => {
    for (const [method, path] of [
      ["GET", "/siswa"],
      ["POST", "/siswa"],
      ["PUT", "/siswa/0011"],
      ["DELETE", "/siswa/0011"],
    ] as const) {
      const json = method === "GET" ? undefined : DATA_BARU;
      expect((await panggil(method, path, { json })).status).toBe(401);
      expect((await panggil(method, path, { cookie: siswa, json })).status).toBe(403);
    }
  });
});
