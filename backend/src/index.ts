import { app } from "./app";
import { env } from "./config/env";

const server = Bun.serve({
  port: env.port,
  fetch: app.fetch,
});

console.log(`Backend jalan di http://localhost:${server.port}/api/v1`);
