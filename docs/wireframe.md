# Wireframe

Gambar desain ada di [desain/](desain/). Angka, nama, dan foto di dalamnya hanya
contoh. Halaman yang tidak punya gambar dijelaskan dengan susunan teks, dan
memakai gaya yang sama.

## Aturan tampilan

| Bagian       | Aturan                                                                                                                    |
| ------------ | ------------------------------------------------------------------------------------------------------------------------- |
| Font         | Poppins                                                                                                                   |
| Latar        | `#f6fafd`, permukaan putih, isian lembut `#e9f1f9`                                                                        |
| Teks         | `#10243d`, teks redup `#566779`                                                                                           |
| Warna aksi   | `#1259c3`, untuk tombol utama dan pilihan aktif                                                                           |
| Radius       | 8 untuk tombol dan isian, 12 untuk kotak kecil, 18 untuk kartu                                                            |
| Bayangan     | Hanya untuk menu pil, lembar bawah, dan pilihan aktif di tombol pilihan                                                   |
| Status       | Selalu memakai teks. Menunggu kuning, Diproses biru, Selesai hijau                                                        |
| Animasi      | Memilih ruangan, membuka lembar bawah, dan pindah halaman. Di bawah 250 ms, mati kalau pengguna meminta gerakan dikurangi |
| Sumber warna | Semua warna berupa token: `web/src/app/globals.css` dan `mobile/src/lib/warna.ts`                                         |

## Admin (web)

| Alamat                 | Isi                                         |
| ---------------------- | ------------------------------------------- |
| `/admin`               | Dashboard                                   |
| `/admin/denah`         | Denah sekolah dan panel laporan per ruangan |
| `/admin/aspirasi`      | Daftar semua aspirasi dengan filter         |
| `/admin/aspirasi/[id]` | Detail, ubah status, catatan progres        |
| `/admin/ruangan`       | Kelola gedung dan ruangan                   |
| `/admin/kategori`      | Kelola kategori                             |
| `/admin/siswa`         | Kelola siswa                                |
| `/admin/laporan`       | Laporan bulanan untuk dicetak di kertas A4  |

Menu ada di kiri. Di layar kecil, menu jadi panel geser yang dibuka lewat tombol.

### Dashboard

![Dashboard admin](desain/1-admin-dasbor.png)

### Denah

![Denah admin](desain/2-admin-denah.png)

Klik ruangan membuka panel kanan. Kalau ada lebih dari satu laporan aktif,
semuanya tampil berurutan di panel itu.

### Daftar aspirasi

![Daftar aspirasi](desain/3-admin-aspirasi.png)

### Ruangan

![Kelola ruangan](desain/4-admin-ruangan.png)

Klik satu sisi untuk mengisinya. Klik satu ruangan untuk mengganti nama, menggeser,
atau menghapusnya.

### Detail aspirasi

```
| < Aspirasi                                                       |
| Lampu, Lab RPL                                        [Diproses] |
|                                                                  |
| [ foto ]                            | Tindakan                   |
| Dua lampu di baris belakang mati    | Umpan balik (wajib)        |
| Adi Pratama, XII RPL 1              | [________________________] |
| 2 siswa lain mengalami hal yang sama| [Tandai selesai]           |
|                                     |                            |
| Perjalanan laporan                  | Catatan progres            |
| (x) Dikirim    5 Des 2026, 08.00    | [________________________] |
| (x) Diproses   6 Des 2026, 10.00    | [Tambah catatan]           |
| ( ) Selesai                         |                            |
```

Saat Menunggu, tombolnya "Mulai proses" dan "Langsung tandai selesai". Kedua
form disembunyikan setelah status Selesai.

### Kategori dan siswa

```
| Siswa                                             [Tambah siswa] |
| Cari [______________] [Cari]                                     |
|                                                                  |
| NIS        | Nama          | Kelas     |                         |
| 0051234501 | Adi Pratama   | XII RPL 1 | [Ubah] [Hapus]          |
```

Form tambah dan ubah muncul di dialog. Hapus selalu meminta konfirmasi.

### Laporan cetak

```
| Laporan pengaduan sarana sekolah                                 |
| Desember 2026. Dicetak 24 Des 2026.                              |
| 32 laporan masuk dan 24 diselesaikan bulan ini.                  |
|                                                                  |
| Status laporan yang masuk     | Kategori                         |
|                                                                  |
| Tanggal | Ruangan | Kerusakan | Siswa | Status                   |
```

## Siswa (aplikasi HP dan web)

| Layar   | Aplikasi HP      | Web                    | Isi                                                  |
| ------- | ---------------- | ---------------------- | ---------------------------------------------------- |
| Beranda | `/`              | `/siswa`               | Laporan yang berjalan, penilaian, laporan siswa lain |
| Denah   | `/denah`         | `/siswa/denah`         | Pilih ruangan, Saya juga, lapor                      |
| Lapor   | `/lapor`         | `/siswa/lapor`         | Foto, kategori, keterangan                           |
| Riwayat | `/riwayat`       | `/siswa/riwayat`       | Semua aspirasi milik sendiri                         |
| Progres | `/aspirasi/[id]` | `/siswa/aspirasi/[id]` | Progres dan penilaian                                |
| Kabar   | `/kabar`         | `/siswa/kabar`         | Perubahan dari admin                                 |
| Akun    | `/akun`          | `/siswa/akun`          | Nama, NIS, kelas, dan tombol keluar                  |

Menu bawah berbentuk pil: Beranda, Denah, Riwayat, Akun.

| Beranda                                   | Denah                                 |
| ----------------------------------------- | ------------------------------------- |
| ![Beranda siswa](desain/5-hp-beranda.png) | ![Denah siswa](desain/6-hp-denah.png) |

| Lapor                                     | Progres                                      |
| ----------------------------------------- | -------------------------------------------- |
| ![Lapor kerusakan](desain/7-hp-lapor.png) | ![Progres aspirasi](desain/8-hp-progres.png) |

Dua hal di gambar yang sengaja dibuat berbeda di aplikasi:

- Label Diproses selalu biru. Di gambar Beranda warnanya kuning.
- Judul "Dari fotonya, ini AC" di Lapor diganti "Apa yang rusak?", dan siswa
  memilih kategori sendiri. Tebakan dari foto menunggu fase machine learning.

### Kabar

```
+--------------------------------+
| < Kabar                        |
| ------------------------------ |
| [18] AC, Ruang 18          (o) |
|      Ada catatan baru          |
|      Remote sudah dipesan      |
|      12 Des 2026, 08.30 WIB    |
| ------------------------------ |
| [4]  AC, Ruang 4               |
|      Sudah selesai, laporan    |
|      yang kamu dukung          |
|      10 Des 2026, 14.00 WIB    |
+--------------------------------+
```

Tanda bulat menunjukkan kabar yang belum dibaca.

## Login

```
+--------------------------------+
| Pengaduan Sarana               |
|                                |
| [ Siswa      |      Admin    ] |
|                                |
| NIS                            |
| [____________________________] |
| Password                       |
| [____________________________] |
|                                |
| [           Masuk            ] |
+--------------------------------+
```

Pilihan role hanya ada di web. Label NIS berganti menjadi Username saat Admin
dipilih. Pesan gagal muncul di atas tombol.

`/` di web mengarahkan ke halaman sesuai role, atau ke `/login` kalau belum
login.
