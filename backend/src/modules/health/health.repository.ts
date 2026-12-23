import { sql } from "../../db/client";

export async function pingDatabase(): Promise<void> {
  await sql`select 1`;
}
