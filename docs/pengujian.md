# Pengujian

Pengujian dijalankan pada 24 Desember 2026 di instalasi baru: repository
di-clone ulang, database baru dibuat, lalu langkah di `README.md` diikuti sampai
aplikasi jalan. Setelah itu semua alur dijalankan di browser dengan dua role.

| Bagian   | Yang dipakai                                                        |
| -------- | ------------------------------------------------------------------- |
| Browser  | Microsoft Edge, dikendalikan script Playwright                      |
| Layar    | Siswa 360 x 740, admin 1366 x 768                                   |
| Aplikasi | Web hasil `bun run build`, backend Bun 1.3.13, PostgreSQL 18.4      |
| Data     | Data demo dari `bun run seed`, ditambah data yang dibuat selama tes |

Kasus dijalankan berurutan dalam satu cerita: admin menyiapkan kategori dan akun
siswa baru, siswa itu mengirim aspirasi, admin menanganinya sampai Selesai.
Kolom "Hasil sebenarnya" berisi yang tampil di layar atau isi database.

## Masuk dan hak akses

| No  | Kasus                  | Langkah                                      | Hasil yang diharapkan             | Hasil sebenarnya               | Status |
| --- | ---------------------- | -------------------------------------------- | --------------------------------- | ------------------------------ | ------ |
| U1  | Belum login            | Buka `/`                                     | Diarahkan ke halaman masuk        | Diarahkan ke `/login`          | Lolos  |
| U2  | Password salah         | Masuk sebagai admin dengan password `salah`  | Ada pesan, tetap di halaman masuk | "Username atau password salah" | Lolos  |
| U3  | Siswa membuka admin    | Masuk sebagai siswa, buka `/admin`           | Tidak bisa melihat halaman admin  | Diarahkan ke `/siswa`          | Lolos  |
| U4  | Kembali setelah keluar | Tekan Keluar, lalu tombol kembali di browser | Data tidak tampil lagi            | Tetap di `/login`              | Lolos  |

## Alur siswa

| No  | Kasus                      | Langkah                                                           | Hasil yang diharapkan                       | Hasil sebenarnya                                                                                                  | Status |
| --- | -------------------------- | ----------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------ |
| S1  | Siswa baru                 | Masuk dengan akun yang baru dibuat admin                          | Ada penjelasan dan ajakan mengirim aspirasi | "Belum ada aspirasi." dan tombol Kirim aspirasi                                                                   | Lolos  |
| S2  | Form kosong                | Tekan Kirim aspirasi tanpa mengisi apa pun                        | Tidak terkirim                              | Browser menahan di isian kategori                                                                                 | Lolos  |
| S3  | Foto tidak memenuhi syarat | Pilih file PDF, lalu foto 6 MB (batas saat itu 5 MB)              | Ditolak dengan alasannya                    | "Foto harus berupa file JPG, PNG, atau WebP." dan "Ukuran foto 6 MB, maksimal 5 MB. Pilih foto yang lebih kecil." | Lolos  |
| S4  | Kirim aspirasi             | Isi kategori, lokasi, keterangan, dan foto, lalu kirim            | Tersimpan dan terbuka halaman detailnya     | Terbuka `/siswa/aspirasi/16`, foto tampil, status Menunggu                                                        | Lolos  |
| S5  | Melihat progres            | Buka detail setelah admin mengubah ke Proses dan menambah catatan | Umpan balik dan catatan tampil              | Keduanya tampil, langkah Selesai bertuliskan "Belum sampai tahap ini"                                             | Lolos  |
| S6  | Melihat hasil akhir        | Buka detail setelah admin menyelesaikan                           | Status Selesai dan histori lengkap          | Selesai, 4 baris histori dengan waktu dan nama petugas                                                            | Lolos  |
| S7  | Aspirasi siswa lain        | Siswa lain membuka alamat detail dan fotonya                      | Tidak bisa dilihat                          | "Halaman tidak ditemukan", foto dibalas 404                                                                       | Lolos  |

## Alur admin

| No  | Kasus                       | Langkah                                                           | Hasil yang diharapkan                       | Hasil sebenarnya                                                            | Status |
| --- | --------------------------- | ----------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------- | ------ |
| A1  | Dashboard                   | Masuk sebagai admin                                               | Ringkasan bulan ini dan status sistem       | "8 aspirasi dikirim pada Desember 2026.", backend Aktif, database Terhubung | Lolos  |
| A2  | Tambah kategori             | Tambah kategori Stopkontak                                        | Tersimpan                                   | "Kategori Stopkontak disimpan."                                             | Lolos  |
| A3  | Tambah siswa                | Tambah siswa Fajar Hidayat                                        | Tersimpan                                   | "Data Fajar Hidayat disimpan.", daftar berisi 6 siswa                       | Lolos  |
| A4  | Dashboard bertambah         | Buka dashboard setelah S4                                         | Jumlah naik satu                            | Naik dari 8 menjadi 9, Stopkontak bernilai 1                                | Lolos  |
| A5  | Semua filter digabung       | Filter tanggal, bulan, siswa, kategori, dan status, lalu refresh  | Hanya aspirasi dari S4, filter tidak hilang | 1 aspirasi, setelah refresh tetap sama                                      | Lolos  |
| A6  | Ubah ke Proses              | Pilih Proses, isi umpan balik, simpan                             | Status dan histori berubah                  | "Status diubah ke Proses.", histori bertambah                               | Lolos  |
| A7  | Catatan progres             | Tambah catatan                                                    | Masuk histori, status tetap                 | "Catatan ditambahkan.", status tetap Proses                                 | Lolos  |
| A8  | Selesai tanpa umpan balik   | Pilih Selesai, kosongkan umpan balik, simpan                      | Ditolak                                     | Browser menahan di isian umpan balik, status tetap Proses                   | Lolos  |
| A9  | Selesai                     | Isi umpan balik, simpan                                           | Status Selesai dan tidak bisa diubah lagi   | "Aspirasi sudah Selesai, jadi tidak bisa diubah lagi."                      | Lolos  |
| A10 | Hapus kategori terpakai     | Hapus kategori Stopkontak                                         | Ditolak dengan alasannya                    | "Kategori masih dipakai aspirasi, jadi tidak bisa dihapus"                  | Lolos  |
| A11 | Ganti password siswa        | Isi password baru, lalu siswa masuk dengan password lama dan baru | Hanya password baru yang berlaku            | Password lama ditolak, password baru bisa masuk                             | Lolos  |
| A12 | Hapus siswa dengan aspirasi | Hapus Fajar Hidayat                                               | Ditolak dengan alasannya                    | "Siswa punya aspirasi, jadi tidak bisa dihapus"                             | Lolos  |
| A13 | Cari siswa                  | Cari `fajar`                                                      | Hanya siswa yang cocok                      | 1 siswa, Fajar Hidayat                                                      | Lolos  |

## Ketahanan

| No  | Kasus                     | Langkah                                                      | Hasil yang diharapkan                               | Hasil sebenarnya                                                            | Status |
| --- | ------------------------- | ------------------------------------------------------------ | --------------------------------------------------- | --------------------------------------------------------------------------- | ------ |
| K1  | Klik ganda                | Klik Kirim aspirasi dua kali dengan cepat                    | Hanya satu yang tersimpan                           | 1 aspirasi tersimpan                                                        | Lolos  |
| K2  | Kode HTML di isian        | Isi lokasi dengan `<b>Aula</b>`                              | Tampil sebagai teks biasa                           | Judul bertuliskan `AC, <b>Aula</b>`                                         | Lolos  |
| K3  | Foto rusak                | Kirim dengan file `.jpg` berukuran 0 byte                    | Ditolak dengan alasannya                            | Aspirasi terkirim tanpa foto dan tanpa pesan                                | Gagal  |
| K4  | Sesi habis                | Isi form, hapus cookie, lalu kirim                           | Pesan menyebut cara melanjutkan, isian tidak hilang | "Belum login atau sesi sudah habis" tanpa cara melanjutkan, isian tetap ada | Gagal  |
| K5  | Nama panjang tanpa spasi  | Ubah nama siswa menjadi 95 huruf tanpa spasi                 | Halaman tetap selebar layar                         | Melebar di header siswa, daftar aspirasi admin, dan daftar siswa admin      | Gagal  |
| K6  | Backend mati              | Matikan backend, buka daftar, hidupkan lagi, tekan Coba lagi | Ada pesan, lalu halaman pulih                       | "Data tidak bisa dimuat" dengan menu tetap ada, lalu daftar tampil          | Lolos  |
| K7  | Tidak bergantung internet | Catat semua permintaan browser selama pengujian              | Hanya ke komputer sendiri                           | Hanya ke `localhost`                                                        | Lolos  |

## Hasil

Pengujian pertama: 31 kasus, 28 lolos dan 3 gagal. Tabel di atas berisi hasil
pengujian pertama.

Setelah diperbaiki, 31 kasus itu dijalankan ulang dari awal di database hasil
restore `database.sql`. Semuanya lolos. Kasus yang tadinya gagal:

| No  | Hasil setelah diperbaiki                                                           | Perbaikan                        |
| --- | ---------------------------------------------------------------------------------- | -------------------------------- |
| K3  | "File foto ini kosong atau rusak. Pilih foto lain."                                | [Bug 8](debugging.md#ringkasan)  |
| K4  | "Belum login atau sesi sudah habis. Masuk lagi untuk melanjutkan", isian tetap ada | [Bug 9](debugging.md#ringkasan)  |
| K5  | Semua halaman tetap selebar layar, juga saat semua kolom diisi teks terpanjang     | [Bug 10](debugging.md#ringkasan) |

### Batas foto 8 MB

Batas foto dinaikkan dari 5 MB menjadi 8 MB setelah pengujian di atas. Kasusnya
diuji lagi di Microsoft Edge lewat port 3000, dengan `bun run start` dan
`bun run dev`:

| No  | Kasus                            | Hasil yang diharapkan    | Hasil sebenarnya                                                                 | Status |
| --- | -------------------------------- | ------------------------ | -------------------------------------------------------------------------------- | ------ |
| F1  | Kirim foto 7,5 MB lewat form     | Terkirim dan tampil      | Terkirim, tampil di detail, isi file sama dengan aslinya                         | Lolos  |
| F2  | Kirim foto tepat 8 MB lewat form | Terkirim dan tampil      | Terkirim, tampil di detail, isi file sama dengan aslinya                         | Lolos  |
| F3  | Pilih foto 8,5 MB di form        | Ditolak dengan alasannya | "Ukuran foto 8,5 MB, maksimal 8 MB. Pilih foto yang lebih kecil."                | Lolos  |
| F4  | Kirim 8 MB + 1 byte tanpa form   | Ditolak backend          | 413, "Foto maksimal 8 MB. Pilih foto yang lebih kecil", tidak ada yang tersimpan | Lolos  |

## Test otomatis

| Test                  | Cakupan                                                                                               | Hasil                            |
| --------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------- |
| `bun test` di backend | Migrasi, seed, login, hak akses, validasi, filter, transaksi, histori, dashboard, dan batas bulan WIB | 79 lolos                         |
| Postman lewat Newman  | Semua endpoint, termasuk yang harus ditolak                                                           | 35 request, 42 pemeriksaan lolos |

## Yang belum diuji

- HP sungguhan. Layar HP ditiru dengan ukuran jendela 360 x 740
- Browser selain Microsoft Edge
- Banyak pengguna bersamaan. Yang sudah diuji hanya empat perubahan status
  bersamaan pada aspirasi yang sama
