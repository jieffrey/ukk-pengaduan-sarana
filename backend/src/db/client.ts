import postgres from "postgres";
import { env } from "../config/env";

export const sql = postgres(env.databaseUrl, {
  connect_timeout: 5,
  // Tanpa ini, query menunggu terus selama database mati.
  queue_timeout: 5,
  // NOTICE seperti "relation already exists, skipping" hanya mengotori terminal.
  onnotice: false,
});
