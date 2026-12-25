# Panel lapor di ruangan

Panel kecil di tiap ruangan untuk melapor tanpa membuka HP: siswa menempelkan
kartu, lalu menekan tombol barang yang rusak. Laporannya masuk ke backend yang sama
dengan web dan aplikasi HP.

| Bagian                                                | Keadaan                                                      |
| ----------------------------------------------------- | ------------------------------------------------------------ |
| Backend, dan menu Panel di web admin                  | Sudah jadi                                                   |
| [Panel tiruan](#menjalankan-panel-tiruan) di terminal | Sudah jadi, memakai endpoint yang sama dengan alat sungguhan |
| [Simulasi](#menjalankan-simulasi) rangkaian di Wokwi  | Sudah jadi, tapi laporannya hanya disimpan di memori ESP32   |
| Alat sungguhan                                        | **Belum dibuat**                                             |

## Cara kerja

1. Siswa menempelkan kartu. Kalau kartunya terdaftar, lampu hijau menyala.
2. Dalam 15 detik, siswa menekan tombol barang yang rusak. Waktunya mulai lagi tiap
   kali tombol ditekan.
3. Kalau barang itu belum dilaporkan, laporannya dibuat. Kalau sudah, siswa ikut di
   laporan yang ada, sama seperti "Saya juga" di aplikasi.

| Lampu           | Arti                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------- |
| Kuning mati     | Tidak ada laporan untuk barang itu                                                                          |
| Kuning nyala    | Menunggu                                                                                                    |
| Kuning berkedip | Proses                                                                                                      |
| Hijau nyala     | Kartu dikenal, tombol bisa ditekan                                                                          |
| Merah 1 detik   | Kartu tidak terdaftar, belum menempelkan kartu, sudah ikut di laporannya, atau backend tidak bisa dihubungi |

## Mendaftarkan panel

1. Login sebagai admin di web, buka menu **Panel**, lalu tekan **Tambah panel**.
2. Pilih ruangannya. Satu ruangan hanya bisa punya satu panel.
3. Salin kuncinya, lalu isi di panelnya. Kunci hanya tampil sekali, karena yang
   disimpan di database hanya hash-nya.

Setelah panelnya menyala, keadaannya di web jadi "Tersambung" dalam 10 detik.

Kunci yang hilang tidak bisa dilihat lagi. Tekan **Ganti kunci** untuk membuat yang
baru. Kunci yang lama langsung ditolak.

## Mendaftarkan kartu

1. Tempelkan kartu ke panel. Lampu merah menyala, karena kartunya belum terdaftar.
2. Nomornya muncul di menu **Panel**. Tekan **Salin**.
3. Buka menu **Siswa**, tekan **Ubah** di pemilik kartunya, lalu tempel nomornya di
   isian Kartu.
4. Tempelkan lagi kartunya. Lampu hijau menyala.

Satu kartu hanya untuk satu siswa. Kalau kartunya hilang, kosongkan isiannya supaya
tidak bisa dipakai orang lain.

Data demo dari `bun run seed` sudah berisi dua kartu: `01:02:03:04` milik Adi Pratama,
dan `11:22:33:44` milik Bunga Lestari.

## Menjalankan panel tiruan

Program di terminal yang menirukan alatnya, untuk mencoba backend dan web sebelum
alatnya ada.

1. Jalankan backend, lalu [daftarkan satu panel](#mendaftarkan-panel).
2. Di folder `iot`, salin `.env.example` jadi `.env`, lalu isi `KUNCI_ALAT`. File
   `.env` tidak ikut ter-commit.
3. Masih di folder `iot`, jalankan `bun panel-tiruan.ts`.

| Perintah                           | Menirukan         |
| ---------------------------------- | ----------------- |
| `kartu 01:02:03:04`                | Menempelkan kartu |
| `ac`, `lampu`, `proyektor`, `meja` | Menekan tombol    |
| `keluar`                           | Mematikan panel   |

Contohnya, dengan perintah di baris yang diawali `>`:

```
Panel lapor Ruang 13 siap. Tempelkan kartu.
[AC mati] [Lampu nyala] [Proyektor mati] [Meja/Kursi mati] [hijau mati] [merah mati]
> kartu 01:02:03:04
Halo Adi Pratama. Tekan tombol barang yang rusak.
[AC mati] [Lampu nyala] [Proyektor mati] [Meja/Kursi mati] [hijau nyala] [merah mati]
> ac
[AC nyala] [Lampu nyala] [Proyektor mati] [Meja/Kursi mati] [hijau nyala] [merah mati]
AC di Ruang 13 dilaporkan.
```

Statusnya diambil tiap 5 detik, jadi lampunya ikut berubah setelah laporannya diproses
di web. Kalau backend mati, panelnya menulis "Tidak tersambung" dan terus mencoba lagi.

## Menjalankan simulasi

Simulasi ini untuk rangkaian, tombol, dan lampunya. Laporannya tidak dikirim ke backend.

1. Buka <https://wokwi.com/projects/new/esp32>.
2. Salin isi `simulasi/sketch.ino` ke tab `sketch.ino`, dan isi
   `simulasi/diagram.json` ke tab `diagram.json`.
3. Di tab Library Manager, tambahkan `MFRC522`.
4. Tekan tombol mulai yang hijau, lalu tunggu tulisan
   `Panel lapor Ruang 13 siap. Tempelkan kartu.`

Menempelkan kartu: klik papan RFID, pilih kartunya, lalu tekan **Tap**. Tombol
ditekan dengan mengkliknya.

| Kartu di Wokwi | UID           | Siswa           |
| -------------- | ------------- | --------------- |
| Blue Card      | `01:02:03:04` | Adi Pratama     |
| Green Card     | `11:22:33:44` | Bunga Lestari   |
| Kartu lainnya  |               | Tidak terdaftar |

Tindakan admin ditiru dengan mengetik perintah di Serial Monitor, misalnya
`proses ac` atau `selesai ac`. Nama barangnya `ac`, `lampu`, `proyektor`, dan `meja`.

## Sambungan pin

Papannya ESP32 DevKit V1 30 pin. Tiap lampu memakai resistor 220 ohm.

| Bagian     | Tombol | Lampu |
| ---------- | ------ | ----- |
| AC         | D32    | D27   |
| Lampu      | D33    | D14   |
| Proyektor  | D25    | D13   |
| Meja/Kursi | D26    | D4    |

| Lampu | Pin          |
| ----- | ------------ |
| Hijau | RX2 (GPIO16) |
| Merah | TX2 (GPIO17) |

| RC522 | ESP32                     |
| ----- | ------------------------- |
| SDA   | D21                       |
| SCK   | D18                       |
| MOSI  | D23                       |
| MISO  | D19                       |
| RST   | D22                       |
| GND   | GND                       |
| 3.3V  | 3V3. **Jangan ke VIN/5V** |
| IRQ   | Tidak disambung           |

Sisi lain tiap tombol disambung ke GND. Tombol tidak butuh resistor, karena
memakai resistor pull-up di dalam ESP32: pin bernilai HIGH, dan jadi LOW saat
tombolnya ditekan.

Pin 0, 2, 5, 12, dan 15 sengaja tidak dipakai, karena ESP32 membacanya saat baru
menyala.

## Hasil uji di Wokwi

Dijalankan 24 Desember 2026.

| Yang dicoba                              | Hasil                                                            |
| ---------------------------------------- | ---------------------------------------------------------------- |
| Tekan tombol tanpa kartu                 | Lampu merah, "Tempelkan kartu dulu."                             |
| Kartu Adi, lalu tombol AC dan Meja/Kursi | Lampu hijau, lalu kedua lampu kuningnya menyala                  |
| Adi menekan AC lagi                      | Lampu merah, "Kamu sudah ikut di laporan ini."                   |
| Kartu Bunga, lalu tombol AC              | "AC di Ruang 13 sudah dilaporkan, kamu ikut. Jumlahnya 2 siswa." |
| Kartu yang tidak terdaftar               | "Kartu AA:BB:CC:DD tidak terdaftar."                             |
| Kartu ditahan di pembacanya 4 detik      | Hanya dibaca sekali                                              |
| 15 detik tanpa menekan tombol            | Lampu hijau mati, "Waktu habis"                                  |
| `proses ac`                              | Lampu AC berkedip                                                |
| `selesai meja`                           | Lampu Meja/Kursi mati                                            |
| `selesai lampu` saat tidak ada laporan   | "Lampu tidak punya laporan."                                     |
| Perintah yang tidak dikenal              | Menampilkan contoh perintah                                      |

Rangkaian sungguhan belum diuji. Hasil uji panel tiruan dengan backend dan web ada di
[pengujian.md](../docs/pengujian.md#putaran-keenam-panel-lapor-di-ruangan).

## Yang masih kurang untuk alat sungguhan

- **Program ESP32.** Bagian "server tiruan" di `sketch.ino` harus diganti permintaan HTTP
  ke [endpoint panel](../docs/api.md#panel) lewat WiFi. Urutannya bisa mengikuti
  `panel-tiruan.ts`.
- **Pengaturan di alatnya.** Nama dan password WiFi, alamat backend, dan kunci alat
  ditaruh di file terpisah yang tidak ikut ter-commit.
- **Alamat laptop.** ESP32 tidak bisa memakai `localhost`, jadi alatnya memanggil alamat
  IP laptop. Port 4000 juga harus diizinkan, dengan cara yang sama seperti
  [untuk HP](../README.md#persiapan-sekali-saja).
- **Kartu sungguhan.** Nomornya berbeda-beda, jadi tiap kartu didaftarkan dulu lewat menu
  Panel.

Simulasi gratis di Wokwi tidak bisa membuka `localhost`, jadi sambungan dari ESP32 ke
backend baru bisa diuji di alatnya.

## Kelemahan

- **UID kartu bisa disalin.** UID bisa dibaca dengan HP yang punya NFC, lalu ditulis ke
  kartu khusus yang UID-nya bisa diubah. Orang yang punya salinannya bisa melapor atas
  nama pemilik kartu. Kartu tidak bisa dipakai untuk login, jadi akun siswanya tetap
  tidak bisa dibuka.
- **Kunci alat dikirim lewat HTTP.** Orang di jaringan yang sama bisa membaca kunci dan
  nomor kartunya, lalu mengirim laporan seolah-olah dari panel itu. Kuncinya hanya
  berlaku di endpoint panel untuk satu ruangan, dan bisa diganti kapan saja di web. Cara
  menutupnya adalah memakai HTTPS, yang belum dipasang.
