import { beforeAll, describe, expect, test } from "bun:test";
import { decode } from "hono/jwt";
import { app } from "../src/app";
import { buatToken } from "../src/lib/token";
import { cookieLogin, isiAkunTes, PASSWORD_TES, panggil } from "./bantu";

beforeAll(isiAkunTes);

const SISWA = { nis: "0011", password: PASSWORD_TES };
const ADMIN = { username: "petugas", password: PASSWORD_TES };
const HARI = 24 * 60 * 60;

const login = (headers: Record<string, string> = {}, peran = "siswa", json: unknown = SISWA) =>
  panggil("POST", `/auth/login/${peran}`, { json, headers });
const saya = (headers: Record<string, string>, cookie?: string) =>
  panggil("GET", "/auth/me", { headers, cookie });

describe("login dari aplikasi HP", () => {
  test("token ikut di response, berlaku 30 hari, dan cookie tidak dibuat", async () => {
    const { status, isi, headers } = await login({ "X-Klien": "mobile" });
    expect(status).toBe(200);
    expect(isi.data).toEqual({
      role: "siswa",
      nis: "0011",
      nama: "Ani",
      kelas: "X RPL",
      token: expect.any(String),
    });
    expect(headers.get("Set-Cookie")).toBeNull();

    const { exp = 0 } = decode(isi.data.token).payload;
    const sisaHari = (exp - Date.now() / 1000) / HARI;
    expect(sisaHari).toBeGreaterThan(29.99);
    expect(sisaHari).toBeLessThanOrEqual(30);
  });

  test("tanpa header itu, response dan cookie web tidak berubah", async () => {
    for (const headers of [{}, { "X-Klien": "web" }] as Record<string, string>[]) {
      const hasil = await login(headers);
      expect(hasil.isi.data).not.toHaveProperty("token");
      expect(hasil.headers.get("Set-Cookie")).toContain(`Max-Age=${8 * 60 * 60}`);
    }
  });

  test("admin tetap memakai cookie, walaupun headernya dikirim", async () => {
    const { isi, headers } = await login({ "X-Klien": "mobile" }, "admin", ADMIN);
    expect(isi.data).not.toHaveProperty("token");
    expect(headers.get("Set-Cookie")).toContain("HttpOnly");
  });

  test("password salah tetap 401 tanpa token", async () => {
    const { status, isi } = await login({ "X-Klien": "mobile" }, "siswa", {
      nis: "0011",
      password: "salah",
    });
    expect(status).toBe(401);
    expect(isi).toEqual({ message: "NIS atau password salah" });
  });
});

describe("header Authorization", () => {
  test("Bearer diterima di semua endpoint yang butuh login", async () => {
    const Authorization = `Bearer ${(await login({ "X-Klien": "mobile" })).isi.data.token}`;
    expect((await saya({ Authorization })).isi.data.nama).toBe("Ani");
    const daftar = await panggil("GET", "/aspirasi/saya", { headers: { Authorization } });
    expect(daftar.status).toBe(200);
    const khususAdmin = await panggil("GET", "/aspirasi", { headers: { Authorization } });
    expect(khususAdmin.status).toBe(403);
  });

  test("header dipakai lebih dulu daripada cookie", async () => {
    const Authorization = `Bearer ${await buatToken({ role: "siswa", id: "0022" })}`;
    const { isi } = await saya({ Authorization }, await cookieLogin("siswa", "0011"));
    expect(isi.data.nama).toBe("Budi");
  });

  test("token yang salah atau kedaluwarsa dibalas 401", async () => {
    const lewat = await buatToken({ role: "siswa", id: "0011" }, -10);
    for (const Authorization of ["Bearer asal", "Bearer ", `Bearer ${lewat}`, "Basic YTpi", ""]) {
      expect((await saya({ Authorization })).status).toBe(401);
    }
  });
});

describe("CORS untuk expo start --web", () => {
  const izin = async (origin: string) => {
    const res = await app.request("/api/v1/aspirasi/saya", {
      method: "OPTIONS",
      headers: {
        Origin: origin,
        "Access-Control-Request-Method": "GET",
        "Access-Control-Request-Headers": "authorization,x-klien",
      },
    });
    return res.headers;
  };

  test("hanya port Expo di komputer sendiri yang diizinkan", async () => {
    const headers = await izin("http://localhost:8081");
    expect(headers.get("Access-Control-Allow-Origin")).toBe("http://localhost:8081");
    expect(headers.get("Access-Control-Allow-Headers")).toContain("Authorization");
    // Cookie web tidak ikut terkirim dari origin lain.
    expect(headers.get("Access-Control-Allow-Credentials")).toBeNull();
    expect((await izin("http://situs-lain.test")).get("Access-Control-Allow-Origin")).toBeNull();
  });
});
