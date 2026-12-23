import { Hono } from "hono";
import { healthRoutes } from "./modules/health/health.routes";

export const app = new Hono().basePath("/api/v1");

app.route("/health", healthRoutes);

app.notFound((c) => c.json({ message: "Endpoint tidak ditemukan" }, 404));

app.onError((error, c) => {
  console.error(error);
  return c.json({ message: "Terjadi kesalahan di server" }, 500);
});
