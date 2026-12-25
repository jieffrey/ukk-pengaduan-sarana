import { beforeEach, describe, expect, test } from "bun:test";
import { sql } from "../src/db/client";
import { cookieLogin, isiAkunTes, isiRuanganTes, PASSWORD_TES, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const siswa = await cookieLogin("siswa", "0011");
const DATA_BARU = { nis: "0033", nama: "Cici", kelas: "X TKJ", password: "password33" };

beforeEach(isiAkunTes);

describe("siswa", () => {
  test("daftar siswa tidak membawa password", async () => {
    const { status, isi } = await panggil("GET", "/siswa", { cookie: admin });
    expect(status).toBe(200);
    expect(isi.data).toEqual([
      { nis: "0011", nama: "Ani", kelas: "X RPL", uid_kartu: null },
      { nis: "0022", nama: "Budi", kelas: "XI TKJ", uid_kartu: null },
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
    expect(isi.data).toEqual({ nis: "0033", nama: "Cici", kelas: "X TKJ", uid_kartu: null });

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
    expect(tanpaPassword.isi.data).toMatchObject({
      nis: "0011",
      nama: "Ani Baru",
      kelas: "XI RPL",
    });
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
      { uid_kartu: 1234 },
      { uid_kartu: "kartu" },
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

describe("kartu siswa", () => {
  const ubahKartu = (nis: string, uid_kartu: unknown) =>
    panggil("PUT", `/siswa/${nis}`, {
      cookie: admin,
      json: { nama: "Ani", kelas: "X RPL", uid_kartu },
    });

  test("bentuk apa pun dirapikan sebelum disimpan", async () => {
    const json = { ...DATA_BARU, uid_kartu: "0a 1b 2c 3d" };
    const baru = await panggil("POST", "/siswa", { cookie: admin, json });
    expect(baru.status).toBe(201);
    expect(baru.isi.data.uid_kartu).toBe("0A:1B:2C:3D");

    const bentuk = {
      "01 02 03 04": "01:02:03:04",
      "01-02-03-0a": "01:02:03:0A",
      "01:02:03:0b": "01:02:03:0B",
      "0102030C": "01:02:03:0C",
      " 04:a2:2b:11:22:33:44 ": "04:A2:2B:11:22:33:44",
    };
    for (const [ditulis, rapi] of Object.entries(bentuk)) {
      const { status, isi } = await ubahKartu("0011", ditulis);
      expect(status).toBe(200);
      expect(isi.data.uid_kartu).toBe(rapi);
    }
    const { isi } = await panggil("GET", "/siswa?cari=0011", { cookie: admin });
    expect(isi.data[0].uid_kartu).toBe("04:A2:2B:11:22:33:44");
  });

  test("nomor yang tidak lengkap atau bukan heksadesimal ditolak 400", async () => {
    // "1 2 3 4" ditolak, karena bisa berarti 01:02:03:04 atau 12:34.
    for (const uid of ["1 2 3 4", "01:02:03", "01:02:03:0", "01::02:03:04", "01:02:03:0G"]) {
      const { status, isi } = await ubahKartu("0011", uid);
      expect(status).toBe(400);
      expect(isi.message).toContain("contoh 01:02:03:04");
    }
  });

  test("kosong atau tidak dikirim berarti kartunya dilepas", async () => {
    for (const kosong of ["", "  ", null, undefined]) {
      await ubahKartu("0011", "01:02:03:04");
      expect((await ubahKartu("0011", kosong)).isi.data.uid_kartu).toBeNull();
    }
  });

  test("kartu yang dipakai siswa lain ditolak 409, kartunya sendiri tidak", async () => {
    await ubahKartu("0011", "01:02:03:04");
    expect((await ubahKartu("0011", "01 02 03 04")).status).toBe(200);

    const diubah = await ubahKartu("0022", "01 02 03 04");
    expect(diubah.status).toBe(409);
    expect(diubah.isi.message).toBe("Kartu 01:02:03:04 sudah dipakai siswa lain");
    const json = { ...DATA_BARU, uid_kartu: "01:02:03:04" };
    const ditambah = await panggil("POST", "/siswa", { cookie: admin, json });
    expect(ditambah.status).toBe(409);
    expect(ditambah.isi.message).toContain("sudah dipakai siswa lain");
  });

  test("tidak pernah tampil di endpoint yang dibuka siswa", async () => {
    await ubahKartu("0011", "01:02:03:04");
    await isiRuanganTes();
    await sql`INSERT INTO kategori (ket_kategori) VALUES ('AC')`;
    const form = new FormData();
    form.append("id_kategori", "1");
    form.append("id_ruangan", "1");
    form.append("ket", "AC mati");
    await panggil("POST", "/aspirasi", { cookie: siswa, form });

    const login = await panggil("POST", "/auth/login/siswa", {
      json: { nis: "0011", password: PASSWORD_TES },
    });
    expect(JSON.stringify(login.isi)).not.toContain("kartu");
    for (const [path, nis] of [
      ["/auth/me", "0011"],
      ["/aspirasi/saya", "0011"],
      ["/aspirasi/1", "0011"],
      ["/aspirasi/sekitar", "0022"],
      ["/ruangan/denah", "0022"],
      ["/kabar", "0011"],
    ] as const) {
      const { status, isi } = await panggil("GET", path, {
        cookie: await cookieLogin("siswa", nis),
      });
      expect(status).toBe(200);
      expect(JSON.stringify(isi)).not.toContain("kartu");
      expect(JSON.stringify(isi)).not.toContain("01:02:03:04");
    }
  });
});
