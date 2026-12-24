# Panel lapor di ruangan

Panel kecil di tiap ruangan untuk melapor tanpa membuka HP: siswa menempelkan
kartu, lalu menekan tombol barang yang rusak.

Yang sudah ada baru simulasinya, di [simulasi/](simulasi/). Laporannya disimpan di
memori ESP32 dan **belum dikirim ke backend**.

## Cara kerja

1. Siswa menempelkan kartu. Kalau kartunya terdaftar, lampu hijau menyala.
2. Dalam 15 detik, siswa menekan tombol barang yang rusak. Waktunya mulai lagi tiap
   kali tombol ditekan.
3. Kalau barang itu belum dilaporkan, laporannya dibuat. Kalau sudah, siswa ikut di
   laporan yang ada, sama seperti "Saya juga" di aplikasi.

| Lampu           | Arti                                                                          |
| --------------- | ----------------------------------------------------------------------------- |
| Kuning mati     | Tidak ada laporan untuk barang itu                                            |
| Kuning nyala    | Menunggu                                                                      |
| Kuning berkedip | Proses                                                                        |
| Hijau nyala     | Kartu dikenal, tombol bisa ditekan                                            |
| Merah 1 detik   | Kartu tidak terdaftar, belum menempelkan kartu, atau sudah ikut di laporannya |

## Menjalankan simulasi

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

Belum diuji: rangkaian sungguhan, dan sambungan ke backend.

## Bedanya dengan alat sungguhan

- UID kartu sungguhan berbeda-beda. Kartunya dibaca dulu, lalu didaftarkan ke
  siswanya.
- Bagian "server tiruan" di `sketch.ino` diganti permintaan HTTP ke backend lewat
  WiFi. Backend butuh tabel perangkat dan endpoint untuk alat.
- Simulasi gratis di Wokwi tidak bisa membuka `localhost`, jadi sambungan ke backend
  diuji langsung di alatnya.
