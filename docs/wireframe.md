# Wireframe

Susunan tiap halaman. Siswa memakai HP, jadi halamannya digambar selebar 360px.
Admin memakai laptop.

## Aturan tampilan

| Bagian       | Aturan                                                                       |
| ------------ | ---------------------------------------------------------------------------- |
| Font         | Plus Jakarta Sans                                                            |
| Latar        | `#F7F8F6`, permukaan putih                                                   |
| Teks         | `#1B2420`                                                                    |
| Warna utama  | `#1F4B3F`, untuk tombol utama dan navigasi aktif                             |
| Status       | Selalu memakai teks. Menunggu kuning tua, Proses biru, Selesai hijau         |
| Jejak status | Tiga langkah Menunggu, Proses, Selesai. Ringkas di daftar, lengkap di detail |
| Sumber warna | Semua warna berupa token di `web/src/app/globals.css`                        |

## Peta halaman

| Alamat                 | Role  | Isi                                  |
| ---------------------- | ----- | ------------------------------------ |
| `/login`               | Semua | Login siswa atau admin               |
| `/siswa`               | Siswa | Daftar aspirasi sendiri              |
| `/siswa/kirim`         | Siswa | Form kirim aspirasi                  |
| `/siswa/aspirasi/[id]` | Siswa | Detail aspirasi                      |
| `/admin`               | Admin | Dashboard dan status sistem          |
| `/admin/aspirasi`      | Admin | Daftar semua aspirasi dengan filter  |
| `/admin/aspirasi/[id]` | Admin | Detail, ubah status, catatan progres |
| `/admin/kategori`      | Admin | Kelola kategori                      |
| `/admin/siswa`         | Admin | Kelola siswa                         |

`/` mengarahkan ke halaman sesuai role, atau ke `/login` kalau belum login.

## Login

```
+--------------------------------+
| Pengaduan Sarana Sekolah       |
|                                |
| Masuk sebagai                  |
| (o) Siswa      ( ) Admin       |
|                                |
| NIS                            |
| [____________________________] |
| Password                       |
| [____________________________] |
|                                |
| [           Masuk            ] |
+--------------------------------+
```

Label NIS berganti menjadi Username saat Admin dipilih. Pesan gagal muncul di
atas tombol.

## Siswa: daftar aspirasi

```
+--------------------------------+
| Pengaduan Sarana      [Keluar] |
| Aspirasi saya | Kirim aspirasi |
+--------------------------------+
| Aspirasi saya                  |
| ------------------------------ |
| Lampu, Lab RPL 1               |
| Dua lampu di baris belakang... |
| 5 Des 2026                     |
| Menunggu --- Proses --- Selesai|
| ------------------------------ |
| AC, Kelas XII RPL 1            |
| ...                            |
| ------------------------------ |
| [Sebelumnya]  1 / 2  [Lanjut]  |
+--------------------------------+
```

Langkah yang sudah dilewati ditandai penuh, dan status sekarang ditulis tebal.
Kalau belum ada aspirasi, tampil satu kalimat dan tautan ke form.

## Siswa: kirim aspirasi

```
+--------------------------------+
| Kirim aspirasi                 |
| Kategori                       |
| [ Pilih kategori           v ] |
| Lokasi                         |
| [____________________________] |
| Keterangan                     |
| [                            ] |
| [                      0/500 ] |
| Foto (opsional)                |
| [ Pilih foto ]                 |
| JPG, PNG, atau WebP, maks 5 MB |
| +----------------------------+ |
| | pratinjau      [Hapus foto]| |
| +----------------------------+ |
| [       Kirim aspirasi       ] |
+--------------------------------+
```

## Siswa: detail aspirasi

```
+--------------------------------+
| < Aspirasi saya                |
| Lampu, Lab RPL 1               |
| Dikirim 5 Des 2026, 08.00 WIB  |
| Dua lampu di baris belakang... |
| [ foto ]                       |
|                                |
| Umpan balik                    |
| Lampu pengganti sedang dibeli  |
|                                |
| Progres                        |
| (x) Menunggu                   |
|  |  5 Des 2026, 08.00          |
| (x) Proses                     |
|  |  6 Des 2026, 10.00          |
|  |  Lampu pengganti sedang...  |
|  |  6 Des 2026, 15.00 catatan  |
| ( ) Selesai                    |
+--------------------------------+
```

## Admin: kerangka

Navigasi di kiri untuk laptop, dan di atas untuk HP.

```
+------------------+-----------------------------------------------+
| Pengaduan Sarana | Judul halaman                                 |
|                  |                                               |
| Dashboard        | Isi halaman                                   |
| Aspirasi         |                                               |
| Kategori         |                                               |
| Siswa            |                                               |
|                  |                                               |
| Petugas Sarana   |                                               |
| [Keluar]         |                                               |
+------------------+-----------------------------------------------+
```

## Admin: dashboard

```
| Dashboard, Desember 2026                                         |
| Per status              | Per kategori                           |
| Menunggu  ####  3       | AC            ######  3                |
| Proses    ##    2       | Lampu         ####    2                |
| Selesai   ####  3       | Proyektor     ##      1                |
|                                                                  |
| Menunggu paling lama                                             |
| AC, Kelas XI TKJ 1      Bunga Lestari      12 Nov 2026           |
|                                                                  |
| Status sistem           Backend Aktif      Database Terhubung    |
```

## Admin: daftar aspirasi

```
| Aspirasi                                                         |
| Tanggal [____] Bulan [____] Siswa [___v] Kategori [___v]         |
| Status [___v]                 [Terapkan filter] [Hapus filter]   |
|                                                                  |
| Tanggal    | Siswa         | Kategori | Lokasi    | Status       |
| 5 Des 2026 | Adi Pratama   | Lampu    | Lab RPL 1 | o--o--o      |
| 4 Des 2026 | Bunga Lestari | AC       | Kelas XI  | o--o--o      |
|                                                                  |
| 15 aspirasi                          [Sebelumnya] 1 / 2 [Lanjut] |
```

Di HP, tiap baris tabel berubah menjadi susunan ke bawah.

## Admin: detail aspirasi

```
| < Aspirasi                                                       |
| Lampu, Lab RPL 1                    | Ubah status                |
| Adi Pratama, XII RPL 1              | (o) Proses  ( ) Selesai    |
| Dua lampu di baris belakang mati    | Umpan balik                |
| [ foto ]                            | [________________________] |
|                                     | [Simpan status]            |
| Progres                             |                            |
| (x) Menunggu  5 Des 2026, 08.00     | Catatan progres            |
| ( ) Proses                          | [________________________] |
| ( ) Selesai                         | [Tambah catatan]           |
```

Kedua form disembunyikan setelah status Selesai.

## Admin: kategori dan siswa

```
| Siswa                                                            |
| Cari [______________] [Cari]                     [Tambah siswa]  |
|                                                                  |
| NIS        | Nama          | Kelas     |                         |
| 0051234501 | Adi Pratama   | XII RPL 1 | [Ubah] [Hapus]          |
```

Form tambah dan ubah muncul di dialog. Hapus selalu meminta konfirmasi.
