# Laporan Evaluasi

Ditulis 24 Desember 2026, setelah semua test dijalankan ulang.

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
aplikasi HP, tebakan kategori dari foto, dan keterangan laporan yang berulang.

## Hasil pengujian

| Yang diuji                | Hasil                                                                            |
| ------------------------- | -------------------------------------------------------------------------------- |
| Test otomatis backend     | 182 dari 182 lolos                                                               |
| Semua endpoint di Postman | 74 permintaan, 100 dari 100 pemeriksaan lolos                                    |
| Test server ML            | 17 dari 17 lolos                                                                 |
| Aksesibilitas (axe)       | 17 halaman web dan 9 layar aplikasi HP, tidak ada pelanggaran setelah diperbaiki |
| Build tanpa internet      | Web dan aplikasi HP berhasil                                                     |
| HP sungguhan              | 12 hal dicoba, semuanya berhasil                                                 |
| Kecepatan query           | Paling lama 9,58 ms pada 5.000 laporan                                           |
| Model tebakan kategori    | Benar 98,6% di foto yang dipotong ke bendanya, dan 90,9% di foto utuh            |

Aksesibilitas artinya bisa dipakai lewat keyboard dan pembaca layar. Rinciannya ada di
[pengujian.md](pengujian.md), [performa.md](performa.md), dan
[ml/README.md](../ml/README.md#hasil).

Selama pengerjaan tercatat 33 bug di [debugging.md](debugging.md), dan semuanya sudah
diperbaiki. Bug 31 hanya diperbaiki di data latih yang baru. Model yang dipakai sekarang
dilatih sebelum itu, jadi 13 foto latih dan validasinya mirip dengan foto uji.

## Kelemahan

- **Model belum diuji dengan foto dari sekolah.** Foto ujinya berasal dari sumber yang
  sama dengan foto latihnya, jadi hasil di sekolah bisa lebih rendah.
- **Benda lain masih bisa dapat tebakan.** Dari 34 foto yang bukan keempat kategori, 14
  tetap ditebak. Siswa harus membetulkannya sendiri.
- **Aplikasi HP hanya untuk siswa**, dan dibuka lewat Expo Go. Belum ada file APK yang
  bisa dipasang langsung.
- **Kabar harus dibuka dulu.** Belum ada notifikasi di HP saat status berubah.
- **Akun siswa ditambahkan satu per satu**, dan siswa tidak bisa mengganti password
  sendiri.
- **Baru dicoba di satu laptop.** Banyak pengguna bersamaan dan browser selain Microsoft
  Edge belum diuji. Daftar lengkapnya ada di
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
2. **Panel lapor di ruangan (IoT, alat yang tersambung ke jaringan).** Alat kecil di kelas
   untuk mengirim laporan tanpa membuka HP. Baru ada [simulasinya](../iot/README.md), dan
   belum tersambung ke backend.
