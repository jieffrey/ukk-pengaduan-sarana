import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import type { Siswa } from "./tipe";

export type Sesi = { token: string; siswa: Siswa };

const KUNCI = "sesi";
const KUNCI_PENGENALAN = "pengenalan";
// SecureStore memakai Keystore di Android dan Keychain di iOS. Browser tidak punya, jadi versi web
// yang dipakai untuk mencoba di laptop memakai localStorage.
const DI_WEB = Platform.OS === "web";

/** Membaca sesi yang tersimpan. Output: sesi, atau null kalau belum masuk. */
export async function bacaSesi(): Promise<Sesi | null> {
  const isi = DI_WEB ? localStorage.getItem(KUNCI) : await SecureStore.getItemAsync(KUNCI);
  return isi ? (JSON.parse(isi) as Sesi) : null;
}

/** Menyimpan sesi supaya siswa tidak perlu masuk lagi. Input: sesi, atau null untuk menghapusnya. */
export async function simpanSesi(sesi: Sesi | null): Promise<void> {
  if (!sesi) {
    if (DI_WEB) localStorage.removeItem(KUNCI);
    else await SecureStore.deleteItemAsync(KUNCI);
    return;
  }
  const isi = JSON.stringify(sesi);
  if (DI_WEB) localStorage.setItem(KUNCI, isi);
  else await SecureStore.setItemAsync(KUNCI, isi);
}

/** Membaca apakah pengenalan sudah pernah dilihat di HP ini. */
export async function bacaPengenalan(): Promise<boolean> {
  const isi = DI_WEB
    ? localStorage.getItem(KUNCI_PENGENALAN)
    : await SecureStore.getItemAsync(KUNCI_PENGENALAN);
  return isi !== null;
}

/** Menandai pengenalan sudah dilihat, supaya tidak muncul lagi. */
export async function tandaiPengenalan(): Promise<void> {
  if (DI_WEB) localStorage.setItem(KUNCI_PENGENALAN, "dilihat");
  else await SecureStore.setItemAsync(KUNCI_PENGENALAN, "dilihat");
}
