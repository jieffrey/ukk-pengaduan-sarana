import { Hono } from "hono";
import { pingDatabase } from "./health.repository";

export const healthRoutes = new Hono();

healthRoutes.get("/", async (c) => {
  try {
    await pingDatabase();
    return c.json({ status: "ok", database: "up" });
  } catch (error) {
    console.error("Health check gagal:", error);
    return c.json({ status: "error", database: "down" }, 503);
  }
});
