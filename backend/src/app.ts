import { Hono } from "hono";

export const app = new Hono().basePath("/api/v1");

app.notFound((c) => c.json({ message: "Endpoint tidak ditemukan" }, 404));

app.onError((error, c) => {
  console.error(error);
  return c.json({ message: "Terjadi kesalahan di server" }, 500);
});
