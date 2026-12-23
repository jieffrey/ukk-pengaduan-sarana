import { expect, test } from "bun:test";
import { panggil } from "./bantu";

test("health melaporkan database hidup tanpa perlu login", async () => {
  const { status, isi } = await panggil("GET", "/health");
  expect(status).toBe(200);
  expect(isi).toEqual({ status: "ok", database: "up" });
});

test("endpoint yang tidak ada dibalas 404", async () => {
  expect((await panggil("GET", "/tidak-ada")).status).toBe(404);
});
