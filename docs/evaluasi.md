# Laporan Evaluasi

Diperbarui 25 Desember 2026, setelah panel lapor ditambahkan dan semua test dijalankan
ulang.

## Dibanding permintaan soal

Semua permintaan soal sudah berjalan di web. Letak halamannya ada di
[deskripsi.md](deskripsi.md#permintaan-soal-dan-letaknya).

| Permintaan                                            | Keadaan                                                                                    |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Form aspirasi siswa                                   | Berjalan, dengan ruangan yang dipilih di denah                                             |
| Umpan balik yang mengubah status                      | Berjalan. Tiap perubahan tercatat di histori                                               |
| Admin: daftar per tanggal, bulan, siswa, dan kategori | Berjalan. Filternya bisa digabung dan hasilnya bisa diunduh                                |
| Siswa: status, histori, umpan balik, dan progres      | Berjalan di web dan aplikasi HP                                                            |
| Database sesuai gambar di soal                        | Diikuti, dengan [beberapa perbedaan yang ada alasannya](erd.md#perbedaan-dari-gambar-soal) |

Yang ditambahkan di luar soal: denah sekolah, "Saya juga", penilaian siswa, kabar,
aplikasi HP, tebakan kategori dari foto, keterangan laporan yang berulang, dan panel
lapor di ruangan. Alat untuk panelnya belum ada, jadi untuk sementara ditiru program di
laptop.

## Hasil pengujian

| Yang diuji                | Hasil                                                                            |
| ------------------------- | -------------------------------------------------------------------------------- |
| Test otomatis backend     | 221 dari 221 lolos                                                               |
| Semua endpoint di Postman | 91 permintaan, 125 dari 125 pemeriksaan lolos                                    |
| Test server ML            | 17 dari 17 lolos                                                                 |
| Aksesibilitas (axe)       | 18 halaman web dan 9 layar aplikasi HP, tidak ada pelanggaran setelah diperbaiki |
| Panel lapor               | 31 kasus dengan panel tiruan, semuanya lolos. Belum dengan alat sungguhan        |
| Build tanpa internet      | Web dan aplikasi HP berhasil                                                     |
| HP sungguhan              | 12 hal dicoba, semuanya berhasil                                                 |
| Kecepatan query           | Paling lama 9,58 ms pada 5.000 laporan                                           |
| Model tebakan kategori    | Benar 98,6% di foto yang dipotong ke bendanya, dan 90,9% di foto utuh            |

Aksesibilitas artinya bisa dipakai lewat keyboard dan pembaca layar. Rinciannya ada di
[pengujian.md](pengujian.md), [performa.md](performa.md), dan
[ml/README.md](../ml/README.md#hasil).

Selama pengerjaan tercatat 35 bug di [debugging.md](debugging.md), dan semuanya sudah
diperbaiki. Bug 31 hanya diperbaiki di data latih yang baru. Model yang dipakai sekarang
dilatih sebelum itu, jadi 13 foto latih dan validasinya mirip dengan foto uji.

## Kelemahan

- **Model belum diuji dengan foto dari sekolah.** Foto ujinya berasal dari sumber yang
  sama dengan foto latihnya, jadi hasil di sekolah bisa lebih rendah.
- **Benda lain masih bisa dapat tebakan.** Dari 34 foto yang bukan keempat kategori, 14
  tetap ditebak. Siswa harus membetulkannya sendiri.
- **Aplikasi HP hanya untuk siswa**, dan dibuka lewat Expo Go. Belum ada file APK yang
  bisa dipasang langsung.
- **Panel baru diuji dengan panel tiruan.** Alat ESP32-nya belum ada, jadi pembaca kartu,
  tombol, lampu, dan WiFi-nya belum pernah dicoba.
- **Panel tidak bisa memastikan siapa yang menempelkan kartu.** Yang dibaca hanya nomor
  kartunya, dan nomor itu bisa disalin ke kartu lain.
- **Kunci alat dikirim lewat HTTP tanpa enkripsi.** Orang di jaringan yang sama bisa
  membacanya, lalu mengirim laporan seolah-olah dari ruangan itu. Kuncinya bisa langsung
  diganti di web.
- **Kabar harus dibuka dulu.** Belum ada notifikasi di HP saat status berubah.
- **Akun siswa ditambahkan satu per satu**, dan siswa tidak bisa mengganti password
  sendiri.
- **Baru dicoba di satu laptop.** Banyak pengguna bersamaan, dan browser selain Microsoft
  Edge dan Chromium, belum diuji. Daftar lengkapnya ada di
  [Yang belum diuji](pengujian.md#yang-belum-diuji).

## Kesulitan dan cara mengatasinya

| Kesulitan                                                                                              | Cara mengatasinya                                                                                        |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------- |
| Next.js menyimpan halaman yang ditinggalkan, jadi data lama muncul lagi (bug 6 dan 11)                 | Isian yang sementara dikosongkan saat halaman ditinggalkan, dan datanya diambil lagi saat halaman dibuka |
| Data admin diperbarui otomatis, tapi teks yang sedang diketik ikut hilang (bug 12)                     | Ruangan yang dipilih ditulis di alamat halaman, jadi tidak berubah saat data diperbarui                  |
| Ruangan di denah aplikasi HP harus bisa ditekan di HP dan di browser, padahal caranya berbeda (bug 14) | Bentuk denahnya dihitung sekali, lalu cara menerima tekanannya dibedakan                                 |
| Model selalu memberi tebakan, termasuk untuk foto monitor (bug 27)                                     | Ada batas ragu yang dipilih dengan foto benda lain. Di bawah batas itu, tebakannya tidak ditampilkan     |
| Model kedua lebih baik menolak benda lain, tapi akurasi di foto yang dipotong turun                    | Syaratnya ditetapkan sebelum hasilnya dilihat. Karena satu syarat gagal, model lama tetap dipakai        |

## Rencana berikutnya

1. **Menguji model dengan foto sekolah.** Foto diambil sendiri di kelas, lalu dipakai
   sebagai data uji baru. Kalau hasilnya jauh lebih rendah, sebagian foto lain ditambahkan
   ke data latih.
2. **Membuat alat untuk panel lapor.** Backend, halaman admin, dan panel tiruannya sudah
   jadi. Berikutnya program untuk ESP32, lalu dicoba dengan kartu dan WiFi sungguhan. Yang
   masih kurang ditulis di
   [iot/README.md](../iot/README.md#yang-masih-kurang-untuk-alat-sungguhan).
