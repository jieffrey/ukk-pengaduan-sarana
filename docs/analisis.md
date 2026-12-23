# Analisis Kebutuhan

## Latar belakang

Kerusakan sarana sekolah (AC mati, lampu putus, kursi patah) biasanya
disampaikan secara lisan. Akibatnya laporan mudah terlupa, siswa tidak tahu
tindak lanjutnya, dan sekolah tidak punya catatan untuk menentukan prioritas.

Aplikasi ini mencatat setiap laporan, menampilkan status penyelesaiannya, dan
menyimpan histori penanganannya.

## Pengguna

| Role  | Siapa                           | Perangkat utama | Login dengan          |
| ----- | ------------------------------- | --------------- | --------------------- |
| Siswa | Siswa yang terdaftar di sekolah | HP              | NIS dan password      |
| Admin | Petugas sarana dan prasarana    | Laptop          | Username dan password |

Tidak ada pendaftaran mandiri. Akun siswa dibuat oleh admin.

## Kebutuhan fungsional

### Siswa

| Kode | Kebutuhan                                                            |
| ---- | -------------------------------------------------------------------- |
| S1   | Login memakai NIS dan logout                                         |
| S2   | Mengirim aspirasi: kategori, lokasi, keterangan, dan foto (opsional) |
| S3   | Melihat status penyelesaian tiap aspirasi miliknya                   |
| S4   | Melihat histori aspirasi yang pernah dikirim                         |
| S5   | Melihat umpan balik dari admin                                       |
| S6   | Melihat progres perbaikan beserta tanggal dan catatannya             |

### Admin

| Kode | Kebutuhan                                                                    |
| ---- | ---------------------------------------------------------------------------- |
| A1   | Login memakai username dan logout                                            |
| A2   | Melihat semua aspirasi, disaring per tanggal, bulan, siswa, kategori, status |
| A3   | Mengubah status penyelesaian                                                 |
| A4   | Mengisi umpan balik                                                          |
| A5   | Menambah catatan progres tanpa mengubah status                               |
| A6   | Melihat histori tiap aspirasi                                                |
| A7   | Mengelola data kategori dan siswa                                            |
| A8   | Melihat ringkasan laporan bulan berjalan                                     |

## Kebutuhan nonfungsional

- Berjalan di localhost tanpa internet setelah dependency terpasang.
- Password disimpan dalam bentuk hash, tidak pernah dikirim balik ke browser.
- Hak akses diperiksa di backend, bukan cuma disembunyikan di tampilan.
- Halaman siswa nyaman dipakai di layar 360px.
- Pencarian aspirasi memakai index database.

## Aturan bisnis

1. Aspirasi baru selalu berstatus **Menunggu**.
2. Status hanya bergerak maju: Menunggu, Proses, Selesai. Admin boleh langsung
   dari Menunggu ke Selesai untuk perbaikan yang cepat.
3. Umpan balik **wajib** diisi saat status diubah ke Selesai, dan opsional saat
   diubah ke Proses.
4. Aspirasi yang sudah Selesai tidak bisa diubah atau ditambah catatan lagi.
   Kalau kerusakan terjadi lagi, siswa mengirim aspirasi baru.
5. Setiap perubahan status dan catatan progres tersimpan di histori bersama
   waktu dan nama adminnya.
6. Siswa hanya bisa melihat aspirasi dan foto miliknya sendiri.
7. Aspirasi yang sudah terkirim tidak bisa diedit atau dihapus siswa.
8. Foto berformat JPG, PNG, atau WebP, maksimal 8 MB.
9. Kategori dan siswa yang masih dipakai aspirasi tidak bisa dihapus.
10. Batas hari dan bulan mengikuti zona waktu Asia/Jakarta (WIB).

## Metode pengembangan

Memakai **Waterfall**. Kebutuhannya sudah ditentukan soal dan tidak berubah di
tengah jalan, dan pengerjanya satu orang, jadi tahap yang berurutan cukup.

| Tahap        | Kegiatan                                            | Hasil                                                   |
| ------------ | --------------------------------------------------- | ------------------------------------------------------- |
| Analisis     | Menentukan role, kebutuhan, dan aturan bisnis       | `docs/analisis.md`                                      |
| Desain       | Merancang database, alur program, API, dan tampilan | `docs/erd.md`, `flowchart.md`, `api.md`, `wireframe.md` |
| Implementasi | Membuat database, backend, lalu web                 | Kode di `backend/` dan `web/`                           |
| Pengujian    | Test otomatis backend dan uji alur di browser       | `docs/pengujian.md`, `docs/debugging.md`                |
| Pemeliharaan | Memperbaiki bug yang ditemukan saat pengujian       | Commit perbaikan                                        |
