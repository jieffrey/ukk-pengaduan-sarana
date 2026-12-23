import { beforeAll, describe, expect, test } from "bun:test";
import { Hono } from "hono";
import { sign } from "hono/jwt";
import { app } from "../src/app";
import { env } from "../src/config/env";
import { sql } from "../src/db/client";
import { wajibLogin } from "../src/middleware/wajib-login";
import { cookieLogin, isiAkunTes, PASSWORD_TES, panggil } from "./bantu";

beforeAll(isiAkunTes);

describe("login", () => {
  test("siswa masuk dengan NIS dan mendapat cookie httpOnly", async () => {
    const { status, isi, headers } = await panggil("POST", "/auth/login/siswa", {
      json: { nis: "0011", password: PASSWORD_TES },
    });
    expect(status).toBe(200);
    expect(isi.data).toEqual({ role: "siswa", nis: "0011", nama: "Ani", kelas: "X RPL" });

    const cookie = headers.get("Set-Cookie") ?? "";
    expect(cookie).toContain("HttpOnly");
    expect(cookie).toContain("SameSite=Lax");

    const saya = await panggil("GET", "/auth/me", { cookie: cookie.split(";")[0] });
    expect(saya.isi.data).toEqual(isi.data);
  });

  test("admin masuk dengan username", async () => {
    const { status, isi } = await panggil("POST", "/auth/login/admin", {
      json: { username: "petugas", password: PASSWORD_TES },
    });
    expect(status).toBe(200);
    expect(isi.data).toEqual({
      role: "admin",
      id_admin: 1,
      username: "petugas",
      nama: "Petugas Tes",
    });
  });

  test("akun tidak ada dan password salah dibalas sama persis", async () => {
    const pasangan = [
      ["/auth/login/siswa", { nis: "9999" }, { nis: "0011" }],
      ["/auth/login/admin", { username: "hantu" }, { username: "petugas" }],
    ] as const;
    for (const [path, tidakAda, ada] of pasangan) {
      const a = await panggil("POST", path, { json: { ...tidakAda, password: PASSWORD_TES } });
      const b = await panggil("POST", path, { json: { ...ada, password: "salah" } });
      expect(a.status).toBe(401);
      expect(b.status).toBe(401);
      expect(a.isi).toEqual(b.isi);
      expect(b.headers.get("Set-Cookie")).toBeNull();
    }
  });

  test("siswa tidak bisa masuk lewat login admin", async () => {
    const { status } = await panggil("POST", "/auth/login/admin", {
      json: { username: "0011", password: PASSWORD_TES },
    });
    expect(status).toBe(401);
  });

  test("input kosong atau salah tipe dibalas 400", async () => {
    for (const json of [{}, { nis: "0011" }, { nis: 11, password: "x" }, [], "teks", null]) {
      const { status, isi } = await panggil("POST", "/auth/login/siswa", { json });
      expect(status).toBe(400);
      expect(isi.message).toBeString();
    }
    const rusak = await app.request("/api/v1/auth/login/siswa", { method: "POST", body: "{nis:" });
    expect(rusak.status).toBe(400);
  });
});

describe("sesi", () => {
  test("logout menghapus cookie", async () => {
    const { status, headers } = await panggil("POST", "/auth/logout");
    expect(status).toBe(200);
    expect(headers.get("Set-Cookie")).toContain("token=; Max-Age=0");
  });

  test("tanpa cookie, token palsu, dan token kedaluwarsa dibalas 401", async () => {
    const lampau = Math.floor(Date.now() / 1000) - 10;
    const tokenSalah = [
      undefined,
      "token=asal",
      `token=${await sign({ sub: "0011", role: "siswa" }, "kunci-lain-yang-bukan-milik-server", "HS256")}`,
      `token=${await sign({ sub: "0011", role: "siswa", exp: lampau }, env.jwtSecret, "HS256")}`,
      `token=${await sign({ sub: "0011", role: "kepsek" }, env.jwtSecret, "HS256")}`,
    ];
    for (const cookie of tokenSalah) {
      expect((await panggil("GET", "/auth/me", { cookie })).status).toBe(401);
    }
  });

  test("akun yang sudah dihapus tidak dianggap login", async () => {
    await sql`INSERT INTO siswa (nis, nama, kelas, password) VALUES ('0033', 'Cici', 'X', 'x')`;
    const cookie = await cookieLogin("siswa", "0033");
    expect((await panggil("GET", "/auth/me", { cookie })).status).toBe(200);
    await sql`DELETE FROM siswa WHERE nis = '0033'`;
    expect((await panggil("GET", "/auth/me", { cookie })).status).toBe(401);
  });

  test("role yang salah dibalas 403", async () => {
    const khususAdmin = new Hono().get("/", wajibLogin("admin"), (c) => c.text("ok"));
    const buka = async (role: "siswa" | "admin", id: string) =>
      (await khususAdmin.request("/", { headers: { Cookie: await cookieLogin(role, id) } })).status;
    expect(await buka("siswa", "0011")).toBe(403);
    expect(await buka("admin", "1")).toBe(200);
  });
});
