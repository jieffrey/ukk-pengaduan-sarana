// Dijalankan sekali sebelum semua test, lewat preload di bunfig.toml.
const url = process.env.TEST_DATABASE_URL;
if (!url) {
  throw new Error("Environment variable TEST_DATABASE_URL belum diisi");
}
const namaDatabase = new URL(url).pathname.slice(1);
if (!namaDatabase.endsWith("_test")) {
  throw new Error(`Test ditolak: nama database "${namaDatabase}" tidak berakhiran _test`);
}

// Diisi sebelum client database dimuat, supaya test tidak pernah menyentuh database asli.
process.env.DATABASE_URL = url;
process.env.JWT_SECRET = "kunci-khusus-test-bukan-untuk-dipakai-asli";
process.env.UPLOAD_DIR = `${import.meta.dir}/../uploads/test`;

const { sql } = await import("../src/db/client");
const { jalankanMigrasi } = await import("../src/db/migrate");

// Mulai dari skema kosong, supaya file migrasi ikut teruji dari awal.
await sql`DROP SCHEMA public CASCADE`;
await sql`CREATE SCHEMA public`;
await jalankanMigrasi(sql);

// Menandai file ini sebagai modul, supaya await bisa dipakai di tingkat atas.
export {};
