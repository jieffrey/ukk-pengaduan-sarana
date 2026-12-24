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
| Warna bidang | Di halaman depan dan pengenalan, seluruh bidang layar memakai warna status: kuning menunggu, biru diproses, putih aman    |
| Sumber warna | Semua warna berupa token: `web/src/app/globals.css` dan `mobile/src/lib/warna.ts`                                         |

## Halaman depan (web)

Alamatnya `/`, untuk pengunjung yang belum login. Gambar utamanya denah lantai 3
Gedung 1 dari `gambarDenah`, dengan data contoh yang tetap.

```
| BIRU TUA                                                         |
| Pengaduan Sarana              Cara kerja   Tanya jawab   [Masuk] |
|                                                                  |
| Ada yang                          /\                             |
| rusak?                      /  22    23  \                       |
| Tunjuk                 /   denah lantai 3    \                   |
| ruangannya.                 \    12    13  /                     |
| Pilih ruangan di denah...         \/                             |
| [Lapor sekarang]  Lihat cara kerjanya   Coba tekan satu ruangan  |
|------------------------------------------------------------------|
| KUNING   Kamu lapor Ruang 22.         denah yang sama, 22 kuning |
| BIRU     Petugas menanganinya.        denah yang sama, 22 biru   |
| PUTIH    Kamu yang memastikan.        denah yang sama, 22 putih  |
|          [Sudah beres] [Masih rusak]                             |
|------------------------------------------------------------------|
| KUNING   AC yang sama tidak perlu dilaporkan lima kali.          |
|          AC di Ruang 9, dialami 4 siswa        [Saya juga]       |
|------------------------------------------------------------------|
| PUTIH    Tampilan denah admin, dengan aplikasi HP di depannya    |
|          Tanya jawab                                             |
|------------------------------------------------------------------|
| BIRU     Ruangan mana yang rusak hari ini?   [Lapor sekarang]    |
| Pengaduan Sarana   Masuk   Proyek UKK siswa SMK Taruna Bhakti    |
```

- Dari layar pertama sampai bab ketiga, denahnya diam di tempat yang sama. Yang
  bergerak adalah bidang warnanya, naik dari bawah mengikuti guliran.
- Di HP, denah menempel di bagian atas layar dan tulisannya lewat di bawahnya.
  Navigasinya cukup nama aplikasi dan Masuk.
- Menekan ruangan di layar pertama membuatnya terangkat dan kuning, lalu muncul
  keterangan pendek di atas Lapangan, contoh "Ruang 22, menunggu petugas".
- "Masih rusak" di bab ketiga membuat ruangan dan bidangnya kuning lagi.
- Di layar lebar, denah mulai di sebelah kanan baris judul terpanjang, supaya judul
  tidak lewat di atas ruangan saat digulir.
- Kalau gerakan dikurangi atau layarnya terlalu pendek, denah tidak ditahan. Tiap
  bab tampil berurutan dengan denahnya sendiri.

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
| `/admin/panel`         | Kelola panel di ruangan                     |
| `/admin/laporan`       | Laporan bulanan untuk dicetak di kertas A4  |

Menu ada di kiri. Di layar kecil, menu jadi panel geser yang dibuka lewat tombol.

### Dashboard

![Dashboard admin](desain/1-admin-dasbor.png)

### Denah

![Denah admin](desain/2-admin-denah.png)

Klik ruangan membuka panel kanan. Kalau ada lebih dari satu laporan aktif,
semuanya tampil berurutan di panel itu. Laporan yang berulang diberi keterangan
yang sama seperti di detail aspirasi.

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
| Lampu di Lab RPL sudah 3 kali       |                            |
| dilaporkan dalam 6 bulan.           |                            |
| Lihat riwayatnya                    |                            |
|                                     |                            |
| Perjalanan laporan                  | Catatan progres            |
| (x) Dikirim    5 Des 2026, 08.00    | [________________________] |
| (x) Diproses   6 Des 2026, 10.00    | [Tambah catatan]           |
| ( ) Selesai                         |                            |
```

Saat Menunggu, tombolnya "Mulai proses" dan "Langsung tandai selesai". Kedua
form disembunyikan setelah status Selesai.

Keterangan berulang hanya muncul kalau jumlahnya 2 atau lebih. "Lihat riwayatnya"
membuka daftar aspirasi yang sudah disaring ke ruangan dan kategori itu.

### Kategori dan siswa

```
| Siswa                                             [Tambah siswa] |
| Cari [______________] [Cari]                                     |
|                                                                  |
| NIS        | Nama          | Kelas     |                         |
| 0051234501 | Adi Pratama   | XII RPL 1 | [Ubah] [Hapus]          |
```

Form tambah dan ubah muncul di dialog. Hapus selalu meminta konfirmasi. Form siswa punya
isian Kartu yang boleh kosong, untuk siswa yang melapor dari panel.

### Panel

```
| Panel                                             [Tambah panel] |
|                                                                  |
| Perpustakaan, Gedung 1 lantai 1            [Ganti kunci] [Hapus] |
| Terakhir aktif 24 Des 2026, 14.30 WIB                            |
|------------------------------------------------------------------|
| Ruang 13, Gedung 1 lantai 3                [Ganti kunci] [Hapus] |
| Tersambung                                                       |
| Kartu belum terdaftar: AA:BB:CC:DD  [Salin]                      |
| Ditempelkan 25 Des 2026, 10.00 WIB                               |
```

Setelah panel ditambah atau kuncinya diganti, kuncinya tampil di dialog yang sama dengan
tombol Salin dan peringatan bahwa kunci itu tidak bisa dilihat lagi. Daftarnya diperiksa
tiap 10 detik, jadi keadaan dan kartu yang baru ditempelkan muncul tanpa memuat ulang.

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

Menu bawah berbentuk pil: Beranda, Denah, Riwayat, Akun. Di aplikasi HP, Akun
punya satu baris tambahan: "Lihat pengenalan".

### Web di layar lebar

Web memakai tampilan HP di layar sempit. Mulai dari lebar 768, menunya pindah ke
atas dan isinya memakai lebar layar. Mulai dari lebar 1024, isinya jadi dua kolom:

```
+------------------------------------------------------------------+
| Pengaduan Sarana      Beranda  [Denah]  Riwayat  Kabar  Akun     |
|------------------------------------------------------------------|
| Ruang mana?                              [Gedung 1 | Gedung 2]   |
| +--------------------------------------+ +---------------------+ |
| | [Lantai 1 | 2 | 3 | 4]     warna     | | Lab RPL   Diproses  | |
| |                                      | | laporan di ruangan  | |
| |               denah                  | |                     | |
| |                                      | | [ Lapor kerusakan ] | |
| +--------------------------------------+ +---------------------+ |
+------------------------------------------------------------------+
```

| Halaman | Kolom kiri                      | Kolom kanan                 |
| ------- | ------------------------------- | --------------------------- |
| Beranda | Laporan berjalan dan penilaian  | Laporan siswa lain          |
| Denah   | Denah                           | Ruangan yang dipilih        |
| Lapor   | Foto                            | Kategori, keterangan, kirim |
| Progres | Foto, keterangan, dan penilaian | Garis waktu                 |

Riwayat, Kabar, dan Akun tetap satu kolom. Menu Kabar hanya ada di menu atas. Di
HP, Kabar dibuka dari lonceng di Beranda.

| Beranda                                   | Denah                                 |
| ----------------------------------------- | ------------------------------------- |
| ![Beranda siswa](desain/5-hp-beranda.png) | ![Denah siswa](desain/6-hp-denah.png) |

| Lapor                                     | Progres                                      |
| ----------------------------------------- | -------------------------------------------- |
| ![Lapor kerusakan](desain/7-hp-lapor.png) | ![Progres aspirasi](desain/8-hp-progres.png) |

Satu hal di gambar yang sengaja dibuat berbeda di aplikasi: label Diproses selalu
biru. Di gambar Beranda warnanya kuning.

### Judul kategori di Lapor

Judul di atas pilihan kategori mengikuti keadaan tebakannya:

| Keadaan                            | Judul                 | Keterangan               | Kategori       |
| ---------------------------------- | --------------------- | ------------------------ | -------------- |
| Belum ada foto                     | Apa yang rusak?       | -                        | Belum terpilih |
| Menunggu tebakan                   | Apa yang rusak?       | Mengenali foto...        | Belum terpilih |
| Ada tebakan                        | Dari fotonya, ini AC. | Salah? Pilih yang benar. | AC terpilih    |
| Tebakannya diganti siswa           | Apa yang rusak?       | -                        | Pilihan siswa  |
| Ragu, server ML mati, terlalu lama | Apa yang rusak?       | -                        | Belum terpilih |
| Siswa memilih sebelum tebakan jadi | Apa yang rusak?       | -                        | Pilihan siswa  |

- Judul dan keterangannya ada di satu baris. Di HP yang sempit, keterangan untuk
  nama yang panjang seperti Meja/Kursi pindah ke baris kedua.
- Kalau fotonya dihapus atau diganti, tebakan yang lama dibatalkan. Pilihan yang
  dibuat siswa tidak ikut hilang.
- Tombol "Kirim laporan" tidak menunggu tebakan.

### Pengingat di Lapor

Muncul di bawah pilihan kategori kalau kerusakan yang sama sudah dilaporkan dan
belum Selesai:

```
+----------------------------------+
| AC di Ruang 13 sudah dilaporkan  |
| "AC menyala tapi tidak dingin"   |
| 3 Des 2026, menunggu, 4 siswa    |
| [ Saya juga ] [ Bukan, ini beda ]|
+----------------------------------+
```

| Keadaan                 | Yang tampil                                                                       |
| ----------------------- | --------------------------------------------------------------------------------- |
| Laporan siswa lain      | Seperti di atas. "Saya juga" membuka denah di ruangan itu                         |
| Sudah pernah ikut       | "Kamu sudah ikut di laporan ini" dan "Bukan, ini beda"                            |
| Laporan milik sendiri   | "Kamu sudah melaporkan ini", "Lihat progres", dan "Bukan, ini beda"               |
| Lebih dari satu laporan | Milik sendiri dulu, lalu yang paling banyak didukung. "Bukan, ini beda" satu saja |
| Kategori Lainnya        | Tidak ada pengingat                                                               |
| Datanya gagal diambil   | Tidak ada pengingat dan tidak ada pesan                                           |

- "Bukan, ini beda" menutup pengingat. Pengingat muncul lagi kalau kategorinya
  diganti.
- Tombol "Kirim laporan" tetap bisa ditekan, dan isian yang sudah diketik tidak
  hilang.
- Kalau "Saya juga" gagal, pesannya muncul di pengingat dan siswa tetap di form.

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

### Pengenalan (aplikasi HP)

Alamatnya `/pengenalan`. Muncul sekali sebelum login, dan bisa dibuka lagi dari
Akun.

```
+------------------+  +------------------+  +------------------+
| BIRU TUA         |  | KUNING           |  | BIRU             |
|           Lewati |  |           Lewati |  |                  |
|       /\         |  |       /\         |  |       /\         |
|   /  denah   \   |  |   / 22 kuning \  |  |   /  22 biru  \  |
|       \/         |  |       \/         |  |       \/         |
|                  |  |                  |  |                  |
| Tunjuk           |  | Kirim, atau ikut |  | Pantau sampai    |
| ruangannya.      |  | Saya juga.       |  | beres.           |
| penjelasan       |  | penjelasan       |  | penjelasan       |
| === --- ---      |  | --- === ---      |  | --- --- ===      |
| [    Lanjut    ] |  | [    Lanjut    ] |  | [    Masuk     ] |
+------------------+  +------------------+  +------------------+
```

- Denahnya satu dan tidak berpindah. Yang berganti adalah warna layar, keadaan
  ruangan, dan tulisannya.
- Di langkah pertama ruangannya bisa ditekan. Kalau dilewati, contohnya Ruang 22.
- Pindah langkah dengan menggeser layar atau menekan "Lanjut". Tombol kembali
  Android mundur satu langkah.
- Kalau dibuka dari Akun, tombol terakhirnya "Selesai" dan kembali ke Akun.
- Di layar kecil atau saat huruf HP diperbesar, denahnya yang mengecil, bukan
  tulisannya.

## Login

```
+--------------------------------+
| < Halaman awal                 |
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

Pilihan role dan tautan ke halaman awal hanya ada di web. Label NIS berganti
menjadi Username saat Admin dipilih. Pesan gagal muncul di atas tombol.

Pengguna yang sudah login dan membuka `/` atau `/login` di web diarahkan ke
beranda sesuai role-nya.
