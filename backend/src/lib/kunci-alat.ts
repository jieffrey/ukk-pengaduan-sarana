import { createHash, randomBytes } from "node:crypto";

/** Membuat kunci alat dari 32 byte acak. Output: 64 karakter heksadesimal. */
export function buatKunci(): string {
  return randomBytes(32).toString("hex");
}

/**
 * Menghitung hash SHA-256 dari kunci alat, untuk disimpan dan dicari di database.
 * Password memakai hash yang lambat karena dibuat orang, jadi bisa ditebak. Kunci ini acak dan
 * panjang, jadi tidak bisa ditebak dan hash yang cepat sudah cukup. Hasilnya juga selalu sama untuk
 * kunci yang sama, jadi panelnya bisa langsung dicari lewat index.
 * Input: kunci. Output: 64 karakter heksadesimal.
 */
export function hitungHash(kunci: string): string {
  return createHash("sha256").update(kunci).digest("hex");
}
