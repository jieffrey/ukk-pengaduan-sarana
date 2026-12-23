import { Hono } from "hono";
import { type EnvSesi, wajibLogin } from "../../middleware/wajib-login";
import { susunDashboard } from "./dashboard.service";

export const dashboardRoutes = new Hono<EnvSesi>();

dashboardRoutes.get("/", wajibLogin("admin"), async (c) => {
  return c.json({ data: await susunDashboard(new Date()) });
});
