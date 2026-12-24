import { afterAll, beforeEach, describe, expect, test } from "bun:test";
import { readdir } from "node:fs/promises";
import { env } from "../src/config/env";
import { sql } from "../src/db/client";
import { cookieLogin, isiAkunTes, panggil } from "./bantu";

const admin = await cookieLogin("admin", "1");
const siswa = await cookieLogin("siswa", "0011");

const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 1, 2, 3];

function formFoto(foto: File | string = new File([new Uint8Array(PNG)], "foto.png")): FormData {
  const form = new FormData();
  form.set("foto", foto);
  return form;
}

// Server tiruan pengganti server ML. Jawabannya diganti oleh tiap test.
const jawab = (isi: object, status = 200) => Response.json(isi, { status });
let jawaban: (req: Request) => Response | Promise<Response>;
const serverMl = Bun.serve({ port: 0, fetch: (req) => jawaban(req) });
const alamatTiruan = `http://localhost:${serverMl.port}`;

const minta = (form = formFoto()) => panggil("POST", "/tebakan", { cookie: siswa, form });

beforeEach(async () => {
  env.mlUrl = alamatTiruan;
  jawaban = () => jawab({ kelas: "ac", keyakinan: 0.97, yakin: true });
  await isiAkunTes();
  await sql`
    INSERT INTO kategori (ket_kategori) VALUES ('AC'), ('Lampu'), ('Proyektor'), ('Meja/Kursi')
  `;
});

afterAll(() => serverMl.stop(true));

describe("tebakan", () => {
  test("tiap kelas dicocokkan dengan kategorinya", async () => {
    const pasangan = { ac: "AC", lampu: "Lampu", proyektor: "Proyektor", meja_kursi: "Meja/Kursi" };
    for (const [kelas, nama] of Object.entries(pasangan)) {
      jawaban = () => jawab({ kelas, keyakinan: 0.97, yakin: true });
      const { status, isi } = await minta();
      expect(status).toBe(200);
      expect(isi.data).toEqual({ id_kategori: expect.any(Number), ket_kategori: nama });
    }
  });

  test("fotonya diteruskan utuh ke server ML dan tidak disimpan", async () => {
    const daftarFoto = () => readdir(env.uploadDir).catch(() => []);
    const sebelum = await daftarFoto();
    let diterima: number[] = [];
    let alamat = "";
    jawaban = async (req) => {
      alamat = new URL(req.url).pathname;
      const file = (await req.formData()).get("file") as File;
      diterima = [...new Uint8Array(await file.arrayBuffer())];
      return jawab({ kelas: "ac", keyakinan: 0.97, yakin: true });
    };
    await minta();
    expect(alamat).toBe("/predict");
    expect(diterima).toEqual(PNG);
    expect(await daftarFoto()).toEqual(sebelum);
  });

  test("tidak ada tebakan kalau modelnya ragu atau server ML membalas error", async () => {
    const tanpaTebakan = [
      () => jawab({ kelas: "ac", keyakinan: 0.4, yakin: false }),
      () => jawab({ detail: "Foto rusak" }, 400),
      () => jawab({ detail: "Error" }, 500),
      () => new Response("bukan JSON"),
      () => jawab({ kelas: "kulkas", keyakinan: 0.97, yakin: true }),
    ];
    for (jawaban of tanpaTebakan) {
      const { status, isi } = await minta();
      expect(status).toBe(200);
      expect(isi).toEqual({ data: null });
    }
  });

  test("tidak ada tebakan kalau server ML mati", async () => {
    env.mlUrl = "http://localhost:1";
    expect(await minta()).toMatchObject({ status: 200, isi: { data: null } });
  });

  test("server ML yang terlalu lama hanya ditunggu 5 detik", async () => {
    jawaban = async () => {
      await Bun.sleep(8000);
      return jawab({ kelas: "ac", keyakinan: 0.97, yakin: true });
    };
    const mulai = Date.now();
    expect(await minta()).toMatchObject({ status: 200, isi: { data: null } });
    expect(Date.now() - mulai).toBeWithin(4900, 6500);
  }, 10_000);

  test("kategori yang diganti namanya atau dihapus admin tidak ditebak", async () => {
    await sql`UPDATE kategori SET ket_kategori = 'Pendingin' WHERE ket_kategori = 'AC'`;
    expect((await minta()).isi).toEqual({ data: null });

    await sql`DELETE FROM kategori`;
    expect((await minta()).isi).toEqual({ data: null });
  });

  test("foto yang salah ditolak sebelum sampai ke server ML", async () => {
    let dipanggil = false;
    jawaban = () => {
      dipanggil = true;
      return jawab({});
    };
    const besar = new Uint8Array(8 * 1024 * 1024 + 1);
    besar.set(PNG);

    expect((await minta(new FormData())).status).toBe(400);
    expect((await minta(formFoto("bukan file"))).status).toBe(400);
    expect((await minta(formFoto(new File(["<script>"], "foto.png")))).status).toBe(400);
    expect((await minta(formFoto(new File([besar], "foto.png")))).status).toBe(413);
    expect((await panggil("POST", "/tebakan", { cookie: siswa, json: {} })).status).toBe(400);
    expect(dipanggil).toBe(false);
  });

  test("belum login dibalas 401, admin dibalas 403", async () => {
    expect((await panggil("POST", "/tebakan", { form: formFoto() })).status).toBe(401);
    const { status } = await panggil("POST", "/tebakan", { cookie: admin, form: formFoto() });
    expect(status).toBe(403);
  });
});
