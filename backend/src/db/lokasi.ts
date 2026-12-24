import { sql } from "./client";

/**
 * Potongan SQL yang menulis lokasi dari data ruangan, contoh "Ruang 4, Gedung 1 lantai 1".
 * Dipakai di query yang menyebut tabel ruangan sebagai r dan gedung sebagai g.
 */
export function lokasiRuangan() {
  return sql`r.nama || ', ' || g.nama || ' lantai ' || r.lantai`;
}
