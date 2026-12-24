import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { Platform } from "react-native";

const SISI_TERPANJANG = 1600;

/**
 * Mengecilkan foto dan mengubahnya ke JPEG. Foto kamera HP bisa lebih dari 8 MB, sedangkan hasilnya
 * di bawah 2 MB. Data lokasi yang disimpan kamera di dalam foto juga ikut hilang.
 */
async function kecilkan({ uri, width, height }: ImagePicker.ImagePickerAsset): Promise<string> {
  const gambar = ImageManipulator.manipulate(uri);
  if (Math.max(width, height) > SISI_TERPANJANG) {
    gambar.resize(width > height ? { width: SISI_TERPANJANG } : { height: SISI_TERPANJANG });
  }
  const jadi = await gambar.renderAsync();
  const hasil = await jadi.saveAsync({ format: SaveFormat.JPEG, compress: 0.7 });
  return hasil.uri;
}

/**
 * Meminta foto dari kamera atau galeri, lalu mengecilkannya.
 * Input: asal foto. Output: alamat foto di HP, atau null kalau siswa batal memilih.
 * Gagal: Error dengan pesan yang siap ditampilkan.
 */
export async function ambilFoto(asal: "kamera" | "galeri"): Promise<string | null> {
  if (asal === "kamera") {
    const izin = await ImagePicker.requestCameraPermissionsAsync();
    if (!izin.granted) {
      throw new Error("Kamera belum diizinkan. Izinkan di pengaturan HP, atau pilih dari galeri.");
    }
  }
  const buka =
    asal === "kamera" ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync;
  try {
    const hasil = await buka({ mediaTypes: ["images"] });
    const foto = hasil.assets?.[0];
    return foto ? await kecilkan(foto) : null;
  } catch {
    throw new Error("Fotonya tidak bisa dibuka. Coba foto lain.");
  }
}

/**
 * Mengubah alamat foto menjadi berkas untuk FormData.
 * Input: alamat dari ambilFoto. Output: berkas yang isinya dibaca saat dikirim.
 */
export async function berkasFoto(uri: string): Promise<Blob> {
  // Di HP, fetch bawaan Expo hanya menerima File, bukan bentuk { uri } seperti contoh lama.
  if (Platform.OS !== "web") return new File(uri);
  const res = await fetch(uri);
  return res.blob();
}
