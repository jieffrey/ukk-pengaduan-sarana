import { Hono } from "hono";
import { cors } from "hono/cors";
import { HTTPException } from "hono/http-exception";
import { aspirasiRoutes } from "./modules/aspirasi/aspirasi.routes";
import { authRoutes } from "./modules/auth/auth.routes";
import { dashboardRoutes } from "./modules/dashboard/dashboard.routes";
import { dukunganRoutes } from "./modules/dukungan/dukungan.routes";
import { healthRoutes } from "./modules/health/health.routes";
import { historiRoutes } from "./modules/histori/histori.routes";
import { kabarRoutes } from "./modules/kabar/kabar.routes";
import { kategoriRoutes } from "./modules/kategori/kategori.routes";
import { panelRoutes } from "./modules/panel/panel.routes";
import { penilaianRoutes } from "./modules/penilaian/penilaian.routes";
import { perangkatRoutes } from "./modules/perangkat/perangkat.routes";
import { ruanganRoutes } from "./modules/ruangan/ruangan.routes";
import { siswaRoutes } from "./modules/siswa/siswa.routes";
import { tebakanRoutes } from "./modules/tebakan/tebakan.routes";
import { umpanBalikRoutes } from "./modules/umpan-balik/umpan-balik.routes";

// Aplikasi HP yang dibuka di browser lewat `expo start --web`. Aplikasi di HP dan web Next.js tidak
// memerlukan CORS, jadi origin lain tetap ditolak browser.
const EXPO_WEB = "http://localhost:8081";

export const app = new Hono().basePath("/api/v1");

app.use(
  cors({
    origin: EXPO_WEB,
    allowMethods: ["GET", "POST", "PUT", "DELETE"],
    allowHeaders: ["Authorization", "Content-Type", "X-Klien"],
  }),
);

app.route("/health", healthRoutes);
app.route("/auth", authRoutes);
app.route("/kategori", kategoriRoutes);
app.route("/siswa", siswaRoutes);
app.route("/ruangan", ruanganRoutes);
app.route("/aspirasi", aspirasiRoutes);
app.route("/aspirasi", dukunganRoutes);
app.route("/aspirasi", umpanBalikRoutes);
app.route("/aspirasi", penilaianRoutes);
app.route("/aspirasi", historiRoutes);
app.route("/kabar", kabarRoutes);
app.route("/dashboard", dashboardRoutes);
app.route("/tebakan", tebakanRoutes);
app.route("/perangkat", perangkatRoutes);
app.route("/panel", panelRoutes);

app.notFound((c) => c.json({ message: "Endpoint tidak ditemukan" }, 404));

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return c.json({ message: error.message }, error.status);
  }
  console.error(error);
  return c.json({ message: "Terjadi kesalahan di server" }, 500);
});
