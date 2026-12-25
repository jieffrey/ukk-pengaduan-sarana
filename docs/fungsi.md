# Dokumentasi Fungsi

Fungsi adalah potongan kode yang punya nama dan satu tugas. Yang masuk disebut input,
yang dihasilkan disebut output.

Isi dokumen ini:

1. [Sebelas fungsi inti](#sebelas-fungsi-inti), dijelaskan langkah demi langkah
2. [Semua fungsi backend](#semua-fungsi-backend), dalam tabel
3. [Fungsi penting di web, HP, ML, dan panel tiruan](#fungsi-penting-di-web-hp-ml-dan-panel-tiruan)

Pembagian `routes`, `service`, dan `repository` dijelaskan di
[deskripsi.md](deskripsi.md#bagian-program). Contoh permintaan dan jawabannya ada di
[api.md](api.md).

Kalau gagal, backend membalas satu kode dan satu pesan:

| Kode | Artinya                                                           |
| ---- | ----------------------------------------------------------------- |
| 400  | Isiannya salah                                                    |
| 401  | Belum login, sesinya habis, password salah, atau kunci alat salah |
| 403  | Sudah login, tapi bukan role yang boleh                           |
| 404  | Datanya tidak ada                                                 |
| 409  | Isiannya benar, tapi bertabrakan dengan keadaan data sekarang     |
| 413  | Fotonya terlalu besar                                             |
| 500  | Kesalahan di server. Rinciannya hanya ditulis di terminal backend |

## Sebelas fungsi inti

Semua letak file di bagian ini dihitung dari `backend/src/`.

### 1. Login: `loginSiswa` dan `loginAdmin`

- **Letak:** `modules/auth/auth.service.ts`. Dipanggil `POST /auth/login/siswa` dan
  `POST /auth/login/admin`
- **Input:** NIS atau username, dan password

Proses:

1. Cari akun lewat NIS atau username.
2. Cocokkan password dengan hash di database. Hash adalah hasil acakan password yang
   tidak bisa dibalik, jadi password aslinya tidak pernah disimpan.
3. Kalau akunnya tidak ada, password tetap dicocokkan dengan hash pengganti. Lamanya
   jadi sama, sehingga akun yang terdaftar tidak bisa ditebak dari kecepatan jawaban.
4. Kalau cocok, `routes` membuat token dengan `buatToken`. Token adalah tanda pengenal
   yang ditandatangani server, berisi role dan id pengguna.
5. Di web, token disimpan di cookie selama 8 jam. Di aplikasi HP, token ikut di jawaban
   dan berlaku 30 hari.

**Output:** data akun tanpa password.

**Kalau gagal:** 400 kalau ada isian yang kosong. 401 dengan pesan "NIS atau password
salah" untuk akun yang tidak ada maupun password yang salah, supaya tidak ketahuan mana
yang keliru.

### 2. Memeriksa hak akses: `wajibLogin`

- **Letak:** `middleware/wajib-login.ts`. Dipasang di semua endpoint yang butuh login.
  Middleware adalah fungsi yang berjalan sebelum endpoint-nya
- **Input:** role yang boleh lewat, misalnya `wajibLogin("admin")`

Proses:

1. Ambil token dari header `Authorization`, yang dipakai aplikasi HP. Kalau tidak ada,
   ambil dari cookie.
2. Periksa tanda tangan dan masa berlakunya dengan `bacaToken`.
3. Bandingkan role di token dengan role yang boleh.
4. Simpan role dan id pengguna, supaya bisa dibaca endpoint.

**Output:** permintaan diteruskan ke endpoint.

**Kalau gagal:** 401 kalau tokennya tidak ada, diubah orang, atau habis. 403 kalau
role-nya tidak sesuai. Endpoint-nya tidak pernah dijalankan.

### 3. Kirim aspirasi: `kirimAspirasi`

- **Letak:** `modules/aspirasi/aspirasi.service.ts`. Dipanggil `POST /aspirasi`
- **Input:** NIS dari login, id kategori, id ruangan, keterangan, dan foto kalau ada

Proses:

1. Kalau ada foto, `simpanFoto` memeriksa ukuran dan jenisnya, lalu menyimpannya dengan
   nama acak. Jenisnya dilihat dari isi file, karena nama file bisa dipalsukan.
2. `simpanAspirasi` membuka transaksi, yaitu beberapa perintah SQL yang berhasil semua
   atau batal semua.
3. Di dalamnya, laporan masuk ke `input_aspirasi`, statusnya ke `aspirasi`, dan baris
   pertama ke `histori_aspirasi`. Tulisan lokasi disusun dari data ruangan.
4. Kalau gagal disimpan, foto yang terlanjur tersimpan dihapus lagi.

**Output:** `id_aspirasi` dari laporan baru.

**Kalau gagal:** 400 kalau ada isian yang salah, file-nya bukan foto, atau kategori dan
ruangannya sudah dihapus. 401 kalau akunnya sudah dihapus. 413 kalau fotonya lebih dari
8 MB.

### 4. Daftar aspirasi dengan filter: `cariAspirasi`

- **Letak:** `modules/aspirasi/aspirasi.repository.ts`. Dipanggil `GET /aspirasi` untuk
  admin dan `GET /aspirasi/saya` untuk siswa
- **Input:** filter (tanggal, bulan, NIS, kategori, ruangan, status), nomor halaman, dan
  jumlah baris per halaman

Proses:

1. Sebelum dipanggil, `bacaFilter` di `aspirasi.routes.ts` memeriksa isian filter.
   Filter yang kosong diabaikan. Tanggal dan bulan diubah jadi waktu mulai dan waktu
   akhir dalam WIB.
2. `syaratFilter` menambahkan satu syarat `AND` untuk tiap filter yang terisi, jadi
   filternya bisa digabung.
3. Dua query dijalankan bersamaan: satu mengambil baris di halaman itu dari yang
   terbaru, satu menghitung jumlah semuanya.

**Output:** `baris` di halaman itu, dan `total` semua yang cocok.

**Kalau gagal:** 400 kalau isi filternya salah, misalnya bulan `2026-13`. Kalau tidak ada
yang cocok, hasilnya daftar kosong, bukan error.

Untuk siswa, filternya selalu NIS dari login. Siswa tidak bisa meminta daftar siswa lain.

### 5. Ubah status dan umpan balik: `ubahStatus`

- **Letak:** `modules/umpan-balik/umpan-balik.service.ts`. Dipanggil
  `PATCH /aspirasi/:id/status`
- **Input:** `id_aspirasi`, id admin dari login, status baru, dan umpan balik

Proses:

1. Kalau status barunya Selesai, umpan balik harus terisi.
2. Buka transaksi, lalu kunci laporan itu dengan `kunciAspirasi`. Admin lain yang
   mengubah laporan yang sama menunggu giliran.
3. Bandingkan posisi status lama dan baru di `DAFTAR_STATUS`. Status harus bergerak
   maju: Menunggu, Proses, Selesai. Dari Menunggu boleh langsung ke Selesai.
4. `perbaruiAspirasi` menyimpan status dan umpan balik. Umpan balik lama dipertahankan
   kalau yang baru kosong.
5. `tambahHistori` mencatat perubahannya.

**Output:** status, umpan balik, dan waktu perubahan terbaru.

**Kalau gagal:** 400 kalau Selesai tanpa umpan balik. 404 kalau laporannya tidak ada. 409
kalau statusnya mundur, sama, atau laporannya sudah Selesai. Karena satu transaksi,
status tidak mungkin berubah tanpa tercatat di histori.

### 6. Histori: `ambilDetail`

- **Letak:** `modules/histori/histori.service.ts`. Dipanggil `GET /aspirasi/:id`
- **Input:** pengguna yang login dan `id_aspirasi`

Proses:

1. Ambil laporannya dengan `ambilAspirasi`.
2. `pastikanBolehLihat` memeriksa pemiliknya. Siswa hanya boleh membuka laporannya
   sendiri.
3. `ambilHistori` mengambil semua perubahan dari yang paling lama, beserta nama admin
   yang mengubahnya.
4. Kalau yang meminta admin, tambahkan jumlah laporan berulang dari
   [fungsi nomor 8](#8-laporan-berulang-hitungberulang).

**Output:** data laporan dengan daftar `histori` di dalamnya.

**Kalau gagal:** 404 kalau laporannya tidak ada. Laporan milik siswa lain juga dijawab
404, supaya tidak ketahuan bahwa laporan itu ada.

Baris histori tidak pernah diubah atau dihapus oleh aplikasi. Yang menambahnya adalah
`simpanAspirasi` dan `tambahHistori`.

### 7. "Saya juga": `aturDukungan`

- **Letak:** `modules/dukungan/dukungan.service.ts`. Dipanggil `PUT` untuk ikut dan
  `DELETE` untuk batal, di `/aspirasi/:id/dukungan`
- **Input:** `id_aspirasi`, NIS dari login, dan `true` untuk ikut atau `false` untuk
  batal

Proses:

1. Buka transaksi dan kunci laporannya, supaya statusnya tidak berubah di tengah jalan.
2. Pastikan laporannya ada, milik siswa lain, dan belum Selesai.
3. Kalau ikut, simpan satu baris di tabel `dukungan`. Primary key, yaitu penanda unik
   tiap baris, di tabel itu adalah gabungan laporan dan siswa. Jadi satu siswa hanya
   terhitung sekali walaupun menekan dua kali. Kalau batal, hapus barisnya.
4. Hitung ulang jumlah dukungannya.

**Output:** `id_aspirasi`, `jumlah_dukungan` terbaru, dan `sudah_ikut`.

**Kalau gagal:** 404 kalau laporannya tidak ada. 409 kalau laporan sendiri atau sudah
Selesai. 401 kalau akunnya sudah dihapus.

### 8. Laporan berulang: `hitungBerulang`

- **Letak:** `modules/aspirasi/aspirasi.repository.ts`. Dipanggil `ambilDetail` untuk
  admin
- **Input:** `id_aspirasi`

Proses:

1. Baca ruangan, kategori, dan waktu kirim laporan itu.
2. Hitung laporan dengan ruangan dan kategori yang sama, yang dikirim dalam 6 bulan
   sebelum laporan itu.
3. Laporan itu sendiri ikut dihitung.

**Output:** jumlah laporan. Di halaman admin, keterangannya muncul kalau jumlahnya 2 atau
lebih, misalnya "AC di Ruang 4 sudah 3 kali dilaporkan dalam 6 bulan."

**Kalau tidak bisa dihitung:** laporan lama yang tidak punya ruangan dan kategori Lainnya
tidak dihitung, dan hasilnya selalu 1. Isi kategori Lainnya bisa barang apa saja, jadi
dua laporannya belum tentu tentang barang yang sama.

### 9. Tebakan kategori: `tebakKategori`

- **Letak:** `modules/tebakan/tebakan.service.ts`. Dipanggil `POST /tebakan` tiap kali
  siswa memilih foto
- **Input:** foto

Proses:

1. `periksaFoto` memeriksa ukuran dan jenis foto, sama seperti saat mengirim laporan.
2. `tanyaServerMl` mengirim fotonya ke server ML dan menunggu paling lama 5 detik.
3. Server ML menjawab nama kelas dan `yakin`, yang bernilai benar kalau keyakinannya
   paling sedikit 0,94. Kalau tidak yakin, tebakannya dibuang.
4. Nama kelas dari model, misalnya `meja_kursi`, dicocokkan dengan nama kategori di
   database, yaitu Meja/Kursi.

**Output:** kategori, atau `null` kalau tidak ada tebakan. Fotonya tidak disimpan.

**Kalau gagal:** 400 atau 413 kalau fotonya salah. Kalau server ML mati, lambat, atau
kategorinya sudah dihapus admin, hasilnya `null`, bukan error. Siswa memilih kategorinya
sendiri dan laporan tetap bisa dikirim.

### 10. Penilaian siswa: `nilaiAspirasi`

- **Letak:** `modules/penilaian/penilaian.service.ts`. Dipanggil
  `POST /aspirasi/:id/penilaian`
- **Input:** `id_aspirasi`, NIS dari login, sudah beres atau belum, dan alasannya

Proses:

1. Kalau masih rusak, alasan harus terisi.
2. Buka transaksi dan kunci laporannya.
3. Pastikan yang menilai adalah pemiliknya, statusnya Selesai, dan belum dinilai beres.
4. Kalau beres, `tandaiBeres` mencatat waktunya. Laporan itu tidak bisa diubah lagi.
5. Kalau masih rusak, `bukaLagi` mengembalikan status ke Menunggu, dan alasannya masuk ke
   histori.

**Output:** status terbaru dan waktu dinilai beres.

**Kalau gagal:** 400 kalau alasannya kosong. 404 kalau bukan pemiliknya. 409 kalau belum
Selesai atau sudah dinilai beres.

Ini satu-satunya jalan status bergerak mundur.

### 11. Laporan dari panel: `laporDariPanel`

- **Letak:** `modules/panel/panel.service.ts`. Dipanggil `POST /panel/laporan`
- **Input:** panel yang dikenali dari kuncinya, nomor kartu, dan kategori barangnya

Proses:

1. Tunggu laporan panel sebelumnya selesai. Laporan dikerjakan satu per satu, supaya
   permintaan yang terkirim dua kali karena WiFi putus tidak diperiksa bersamaan.
2. Cari pemilik kartunya. Kalau belum terdaftar, simpan nomornya di panel itu supaya
   bisa disalin admin.
3. Pastikan kategorinya masih ada, karena admin bisa menghapus atau mengganti namanya.
4. Ambil laporan aktif untuk barang itu di ruangan panel. Yang Proses paling depan,
   lalu yang paling lama.
5. Tolak kalau siswa itu sudah melapor atau ikut di salah satunya.
6. Kalau belum ada laporan, buat yang baru lewat `kirimAspirasi`. Kalau sudah ada,
   ikut di laporan yang paling depan lewat `aturDukungan`. Jadi aturannya sama dengan
   laporan dari aplikasi.

**Output:** `dilaporkan` atau `ikut`, dan jumlah siswanya termasuk pelapor.

**Kalau gagal:** 404 kalau kartunya belum terdaftar. 400 kalau kategorinya sudah tidak
ada. 409 kalau siswa itu sudah melapor atau ikut.

## Semua fungsi backend

Tabel ini memuat semua fungsi yang diekspor di `backend/src`, artinya yang bisa dipakai
file lain. Kolom output juga menyebut kode gagalnya kalau ada. `tx` adalah transaksi yang
sedang berjalan.

Tiap `*.routes.ts` hanya mengekspor daftar endpoint-nya, misalnya `aspirasiRoutes`. Semua
daftar itu digabung di `app.ts`.

### `lib`: pembantu yang dipakai banyak modul

| Fungsi          | Input                               | Output                                              | Gunanya                                           |
| --------------- | ----------------------------------- | --------------------------------------------------- | ------------------------------------------------- |
| `susunCsv`      | Judul kolom, isi baris              | Teks CSV                                            | Membuat file yang bisa dibuka di Excel            |
| `errorDatabase` | Error, kode PostgreSQL              | `true` kalau cocok                                  | Mengenali data dobel atau data yang masih dipakai |
| `buatToken`     | Role dan id, masa berlaku           | Token                                               | Tanda pengenal setelah login                      |
| `bacaToken`     | Token                               | Role dan id, atau `null`                            | Memeriksa tanda tangan dan masa berlaku token     |
| `inputSalah`    | Pesan                               | Error 400                                           | Menolak isian yang salah                          |
| `bentrok`       | Pesan                               | Error 409                                           | Menolak yang bertabrakan dengan data sekarang     |
| `bacaJson`      | Permintaan                          | Object, gagal 400                                   | Membaca isi permintaan JSON                       |
| `bacaForm`      | Permintaan                          | Isi form, gagal 400                                 | Membaca form yang bisa membawa foto               |
| `teksOpsional`  | Nilai, nama isian, panjang maksimal | Teks tanpa spasi di ujung, gagal 400                | Memeriksa teks yang boleh kosong                  |
| `teksWajib`     | Nilai, nama isian, panjang maksimal | Teks tanpa spasi di ujung, gagal 400                | Memeriksa teks yang harus diisi                   |
| `passwordWajib` | Nilai, panjang minimal              | Password, gagal 400                                 | Memeriksa password tanpa mengubah isinya          |
| `idDariPath`    | Permintaan, nama data               | Id, gagal 404                                       | Membaca id dari alamat, misalnya `/kategori/3`    |
| `angkaWajib`    | Nilai, nama isian, nilai maksimal   | Bilangan bulat mulai 1, gagal 400                   | Memeriksa isian angka                             |
| `kartuOpsional` | Nilai                               | Nomor seperti `01:02:03:04`, atau `null`, gagal 400 | Merapikan nomor kartu yang boleh kosong           |
| `kartuWajib`    | Nilai                               | Nomor seperti `01:02:03:04`, gagal 400              | Merapikan nomor kartu yang harus diisi            |
| `buatKunci`     | Tidak ada                           | 64 karakter acak                                    | Membuat kunci alat                                |
| `hitungHash`    | Kunci alat                          | Hash SHA-256                                        | Kunci disimpan dan dicari lewat hash-nya          |
| `bacaHalaman`   | Permintaan                          | Nomor halaman, baris per halaman, gagal 400         | Membagi daftar jadi beberapa halaman              |
| `tanggalWib`    | Waktu                               | `YYYY-MM-DD`                                        | Tanggal menurut WIB                               |
| `waktuWib`      | Waktu                               | `YYYY-MM-DD HH:MM`                                  | Tanggal dan jam WIB untuk file CSV                |
| `rentangHari`   | `YYYY-MM-DD`                        | Waktu mulai dan akhir, atau `null`                  | Filter per tanggal                                |
| `rentangBulan`  | `YYYY-MM`                           | Waktu mulai dan akhir, atau `null`                  | Filter per bulan                                  |
| `bulanTerakhir` | Waktu sekarang, jumlah bulan        | Daftar `YYYY-MM`                                    | Bulan-bulan di grafik dashboard                   |
| `rentangMinggu` | Waktu sekarang                      | Waktu mulai dan akhir, mulai Senin                  | Angka "selesai minggu ini"                        |

### `middleware` dan `db`

| Fungsi            | Input                             | Output                             | Gunanya                                                                 |
| ----------------- | --------------------------------- | ---------------------------------- | ----------------------------------------------------------------------- |
| `wajibLogin`      | Role yang boleh                   | Middleware, gagal 401 atau 403     | [Fungsi inti nomor 2](#2-memeriksa-hak-akses-wajiblogin)                |
| `wajibAlat`       | Tidak ada                         | Middleware, gagal 401              | Hanya meloloskan panel yang kuncinya benar, dan mencatat waktu aktifnya |
| `lokasiRuangan`   | Tidak ada                         | Potongan SQL                       | Menulis lokasi seperti "Ruang 4, Gedung 1 lantai 1"                     |
| `jalankanMigrasi` | Koneksi database                  | Nama file yang baru dijalankan     | Membuat dan mengubah tabel lewat file migrasi                           |
| `waktuDemo`       | Bulan, posisi hari, jam, sekarang | Waktu                              | Tanggal data demo, tidak pernah di masa depan                           |
| `isiDataDemo`     | Koneksi database                  | Jumlah yang ditambah dan ditautkan | Mengisi akun, kartu, kategori, ruangan, dan laporan demo                |

### Modul `auth`

| Fungsi                | Input              | Output                               | Gunanya                                                   |
| --------------------- | ------------------ | ------------------------------------ | --------------------------------------------------------- |
| `loginSiswa`          | NIS, password      | Akun, gagal 401                      | [Fungsi inti nomor 1](#1-login-loginsiswa-dan-loginadmin) |
| `loginAdmin`          | Username, password | Akun, gagal 401                      | Sama, untuk admin                                         |
| `ambilAkun`           | Role dan id        | Akun, gagal 401                      | Data pengguna yang sedang login                           |
| `cariSiswaUntukLogin` | NIS                | Siswa dan hash password, atau kosong | Dipakai `loginSiswa`                                      |
| `cariAdminUntukLogin` | Username           | Admin dan hash password, atau kosong | Dipakai `loginAdmin`                                      |
| `ambilSiswa`          | NIS                | Siswa tanpa password, atau kosong    | Dipakai `ambilAkun`                                       |
| `ambilAdmin`          | Id admin           | Admin tanpa password, atau kosong    | Dipakai `ambilAkun`                                       |

### Modul `aspirasi`

| Fungsi                   | Input                          | Output                                  | Gunanya                                                              |
| ------------------------ | ------------------------------ | --------------------------------------- | -------------------------------------------------------------------- |
| `kirimAspirasi`          | Data laporan, foto atau `null` | `id_aspirasi`, gagal 400, 401, atau 413 | [Fungsi inti nomor 3](#3-kirim-aspirasi-kirimaspirasi)               |
| `bukaFoto`               | Pengguna, `id_aspirasi`        | Gambar, gagal 404                       | Menampilkan foto untuk pemilik dan admin                             |
| `susunUnduhan`           | Filter                         | Isi file CSV                            | Tombol unduh di daftar aspirasi                                      |
| `aspirasiTidakDitemukan` | Tidak ada                      | Error 404                               | Pesan yang sama untuk yang tidak ada dan milik siswa lain            |
| `pastikanBolehLihat`     | Pengguna, NIS pemilik          | Tidak ada, gagal 404                    | Siswa hanya bisa membuka laporannya sendiri                          |
| `jelaskanDataTerhapus`   | Error                          | Error 400 atau 401, atau error semula   | Menjelaskan kategori, ruangan, atau akun yang baru dihapus           |
| `simpanAspirasi`         | Data laporan                   | `id_aspirasi`, atau kosong              | Mengisi tiga tabel dalam satu transaksi                              |
| `cariAspirasi`           | Filter, halaman, jumlah baris  | Baris dan total                         | [Fungsi inti nomor 4](#4-daftar-aspirasi-dengan-filter-cariaspirasi) |
| `ambilSemuaAspirasi`     | Filter                         | Semua baris yang cocok                  | Untuk file CSV dan laporan bulanan                                   |
| `hitungPenanda`          | Tidak ada                      | Teks penanda                            | Tanda ada perubahan, diperiksa halaman admin                         |
| `ambilAspirasi`          | `id_aspirasi`                  | Satu laporan, atau kosong               | Halaman detail                                                       |
| `hitungBerulang`         | `id_aspirasi`                  | Jumlah                                  | [Fungsi inti nomor 8](#8-laporan-berulang-hitungberulang)            |
| `ambilFotoAspirasi`      | `id_aspirasi`                  | NIS pemilik dan nama foto, atau kosong  | Dipakai `bukaFoto`                                                   |
| `kunciAspirasi`          | `tx`, `id_aspirasi`            | Status, NIS, waktu dinilai, atau kosong | Membuat perubahan lain di laporan itu menunggu                       |
| `kenaliFoto`             | Isi file                       | `jpg`, `png`, `webp`, atau `null`       | Mengenali jenis foto dari isinya                                     |
| `batasiUkuranFoto`       | Permintaan                     | Middleware, gagal 413                   | Menolak kiriman besar sebelum semuanya diterima                      |
| `bacaFoto`               | Nilai isian form               | File atau `null`, gagal 400             | Mengambil foto dari form                                             |
| `periksaFoto`            | File                           | Isi dan jenis foto, gagal 400 atau 413  | Memeriksa ukuran dan jenis foto                                      |
| `simpanFoto`             | File                           | Nama file acak, gagal 400 atau 413      | Menyimpan foto ke folder `uploads`                                   |
| `hapusFoto`              | Nama file                      | Tidak ada                               | Membuang foto yang laporannya batal disimpan                         |
| `kirimFoto`              | Nama file                      | Gambar, atau `null`                     | Menyiapkan foto untuk browser                                        |

### Modul `umpan-balik`

| Fungsi             | Input                                              | Output                                    | Gunanya                                                          |
| ------------------ | -------------------------------------------------- | ----------------------------------------- | ---------------------------------------------------------------- |
| `ubahStatus`       | `id_aspirasi`, id admin, status, umpan balik       | Kondisi terbaru, gagal 400, 404, atau 409 | [Fungsi inti nomor 5](#5-ubah-status-dan-umpan-balik-ubahstatus) |
| `tambahProgres`    | `id_aspirasi`, id admin, catatan                   | Baris histori baru, gagal 404 atau 409    | Menambah catatan tanpa mengubah status                           |
| `perbaruiAspirasi` | `tx`, `id_aspirasi`, id admin, status, umpan balik | Kondisi terbaru                           | Menyimpan status dan umpan balik                                 |
| `tambahHistori`    | `tx`, `id_aspirasi`, id admin, status, catatan     | Baris histori baru                        | Mencatat satu perubahan                                          |

### Modul `histori`, `penilaian`, dan `dukungan`

| Fungsi           | Input                                  | Output                                    | Gunanya                                                   |
| ---------------- | -------------------------------------- | ----------------------------------------- | --------------------------------------------------------- |
| `ambilDetail`    | Pengguna, `id_aspirasi`                | Laporan dan historinya, gagal 404         | [Fungsi inti nomor 6](#6-histori-ambildetail)             |
| `ambilHistori`   | `id_aspirasi`                          | Daftar perubahan dari yang paling lama    | Dipakai `ambilDetail`                                     |
| `nilaiAspirasi`  | `id_aspirasi`, NIS, beres, alasan      | Kondisi terbaru, gagal 400, 404, atau 409 | [Fungsi inti nomor 10](#10-penilaian-siswa-nilaiaspirasi) |
| `tandaiBeres`    | `tx`, `id_aspirasi`                    | Kondisi terbaru                           | Mencatat waktu dinilai beres                              |
| `bukaLagi`       | `tx`, `id_aspirasi`                    | Kondisi terbaru                           | Mengembalikan status ke Menunggu                          |
| `aturDukungan`   | `id_aspirasi`, NIS, ikut atau batal    | Jumlah dukungan, gagal 401, 404, atau 409 | [Fungsi inti nomor 7](#7-saya-juga-aturdukungan)          |
| `cariSekitar`    | NIS, id ruangan, halaman, jumlah baris | Baris dan total                           | Laporan siswa lain yang belum Selesai, tanpa nama pelapor |
| `simpanDukungan` | `tx`, `id_aspirasi`, NIS               | Tidak ada                                 | Menyimpan satu dukungan                                   |
| `hapusDukungan`  | `tx`, `id_aspirasi`, NIS               | Tidak ada                                 | Menghapus satu dukungan                                   |
| `hitungDukungan` | `tx`, `id_aspirasi`                    | Jumlah                                    | Dipakai `aturDukungan`                                    |

### Modul `kabar` dan `tebakan`

| Fungsi          | Input             | Output                                     | Gunanya                                                  |
| --------------- | ----------------- | ------------------------------------------ | -------------------------------------------------------- |
| `susunKabar`    | NIS               | 30 kabar terbaru, jumlah yang belum dibaca | Isi halaman Kabar                                        |
| `ambilKabar`    | NIS, jumlah baris | Daftar kabar                               | Membaca kabar dari histori yang dibuat admin             |
| `tandaiDibaca`  | NIS               | Tidak ada                                  | Menghilangkan tanda belum dibaca                         |
| `tebakKategori` | Foto              | Kategori atau `null`, gagal 400 atau 413   | [Fungsi inti nomor 9](#9-tebakan-kategori-tebakkategori) |
| `cariKategori`  | Nama kategori     | Kategori, atau kosong                      | Dipakai `tebakKategori`                                  |

### Modul `kategori` dan `siswa`

| Fungsi               | Input                            | Output                                   | Gunanya                                            |
| -------------------- | -------------------------------- | ---------------------------------------- | -------------------------------------------------- |
| `tambahKategori`     | Nama                             | Kategori baru, gagal 409                 | Menambah kategori yang namanya belum ada           |
| `ubahKategori`       | Id, nama                         | Kategori, gagal 404 atau 409             | Mengganti nama kategori                            |
| `hapusKategori`      | Id                               | Tidak ada, gagal 404 atau 409            | Menghapus kategori yang belum dipakai              |
| `ambilSemuaKategori` | Tidak ada                        | Daftar kategori                          | Pilihan di form dan filter                         |
| `simpanKategori`     | Nama                             | Kategori baru                            | Query untuk `tambahKategori`                       |
| `perbaruiKategori`   | Id, nama                         | Kategori, atau kosong                    | Query untuk `ubahKategori`                         |
| `hapusBarisKategori` | Id                               | `true` kalau ada yang terhapus           | Query untuk `hapusKategori`                        |
| `tambahSiswa`        | Data siswa, password             | Siswa tanpa password, gagal 409          | Menambah siswa dan mengacak password-nya           |
| `ubahSiswa`          | Data siswa, password atau `null` | Siswa tanpa password, gagal 404 atau 409 | Mengubah data siswa. `null` berarti password tetap |
| `hapusSiswa`         | NIS                              | Tidak ada, gagal 404 atau 409            | Menghapus siswa yang belum pernah melapor          |
| `ambilSemuaSiswa`    | Kata pencarian                   | Daftar siswa tanpa password              | Halaman Siswa dan filter siswa                     |
| `simpanSiswa`        | Data siswa, hash password        | Siswa tanpa password                     | Query untuk `tambahSiswa`                          |
| `perbaruiSiswa`      | Data siswa, hash atau `null`     | Siswa tanpa password, atau kosong        | Query untuk `ubahSiswa`                            |
| `hapusBarisSiswa`    | NIS                              | `true` kalau ada yang terhapus           | Query untuk `hapusSiswa`                           |

### Modul `ruangan`

"Letak" adalah gabungan gedung, lantai, dan sisi, seperti dijelaskan di
[erd.md](erd.md#letak-ruangan-di-denah).

| Fungsi              | Input                                           | Output                                  | Gunanya                                         |
| ------------------- | ----------------------------------------------- | --------------------------------------- | ----------------------------------------------- |
| `tambahGedung`      | Nama                                            | Gedung baru, gagal 409                  | Menambah gedung kosong                          |
| `gantiNamaGedung`   | Id, nama                                        | Gedung, gagal 404 atau 409              | Mengganti nama gedung                           |
| `tambahRuangan`     | Letak, data ruangan                             | Ruangan baru, gagal 400 atau 409        | Menambah satu ruangan di ujung sisi             |
| `tambahKelas`       | Letak, nomor awal, nomor akhir                  | Daftar ruangan baru, gagal 400 atau 409 | Menambah beberapa kelas sekaligus               |
| `tambahLorong`      | Letak                                           | Lorong baru, gagal 400                  | Menambah petak tanpa nama                       |
| `gantiNamaRuangan`  | Id, nama, label                                 | Ruangan, gagal 404 atau 409             | Mengganti nama ruangan                          |
| `geserRuangan`      | Id, `-1` atau `1`                               | Isi sisi itu, gagal 404                 | Menukar ruangan dengan sebelahnya               |
| `hapusRuangan`      | Id                                              | Tidak ada, gagal 404 atau 409           | Menghapus ruangan yang belum pernah dilaporkan  |
| `kosongkanSisi`     | Letak                                           | Tidak ada, gagal 400 atau 409           | Menghapus semua ruangan di satu sisi            |
| `ambilSemuaRuangan` | Tidak ada                                       | Gedung dan ruangannya                   | Halaman Ruangan dan pilihan ruangan             |
| `ambilDenah`        | Tidak ada                                       | Gedung, ruangan, dan keadaannya         | Warna ruangan dan jumlah laporan di denah       |
| `simpanGedung`      | Nama                                            | Gedung baru                             | Query untuk `tambahGedung`                      |
| `perbaruiGedung`    | Id, nama                                        | Gedung, atau kosong                     | Query untuk `gantiNamaGedung`                   |
| `cariLetak`         | Id ruangan                                      | Letak, atau kosong                      | Mencari sisi tempat ruangan berada              |
| `kunciGedung`       | `tx`, id gedung                                 | Nama gedung, atau kosong                | Membuat admin lain di gedung itu menunggu       |
| `kunciSisi`         | `tx`, letak                                     | Isi sisi itu sesuai urutan              | Membaca keadaan terbaru sebelum diubah          |
| `cariNamaDobel`     | `tx`, id gedung, daftar nama, id yang diabaikan | Nama yang dobel                         | Menolak nama yang sudah ada di gedung itu       |
| `simpanPetak`       | `tx`, letak, urutan pertama, daftar petak       | Petak yang tersimpan                    | Query untuk menambah ruangan, kelas, dan lorong |
| `perbaruiNama`      | `tx`, id, nama, label                           | Ruangan, atau kosong                    | Query untuk `gantiNamaRuangan`                  |
| `simpanUrutan`      | `tx`, daftar id                                 | Tidak ada                               | Menulis urutan 1, 2, 3 sesuai daftar            |
| `cariTerpakai`      | `tx`, daftar id                                 | Nama ruangan yang pernah dilaporkan     | Mencegah ruangan yang punya laporan terhapus    |
| `hapusPetak`        | `tx`, daftar id                                 | Tidak ada                               | Query untuk menghapus ruangan                   |

### Modul `perangkat` dan `panel`

Modul `perangkat` dipakai admin untuk mengelola panel. Modul `panel` dipanggil alatnya.

| Fungsi                | Input                        | Output                                            | Gunanya                                                       |
| --------------------- | ---------------------------- | ------------------------------------------------- | ------------------------------------------------------------- |
| `tambahPerangkat`     | Id ruangan                   | Id panel dan kuncinya, gagal 400 atau 409         | Mendaftarkan panel di satu ruangan                            |
| `gantiKunci`          | Id panel                     | Id panel dan kunci baru, gagal 404                | Membuat kunci lama langsung ditolak                           |
| `hapusPerangkat`      | Id panel                     | Tidak ada, gagal 404                              | Menghapus panel. Laporannya tetap ada                         |
| `ambilSemuaPerangkat` | Tidak ada                    | Daftar panel, tanpa hash kuncinya                 | Halaman Panel                                                 |
| `simpanPerangkat`     | Id ruangan, hash kunci       | Id panel, atau kosong                             | Query untuk `tambahPerangkat`                                 |
| `perbaruiKunci`       | Id panel, hash kunci         | `true` kalau panelnya ada                         | Query untuk `gantiKunci`                                      |
| `hapusBarisPerangkat` | Id panel                     | `true` kalau ada yang terhapus                    | Query untuk `hapusPerangkat`                                  |
| `catatAktif`          | Hash kunci                   | Panel dan ruangannya, atau kosong                 | Dipakai `wajibAlat`                                           |
| `simpanKartuAsing`    | Id panel, nomor kartu        | Tidak ada                                         | Mencatat kartu terakhir yang belum terdaftar                  |
| `statusPanel`         | Panel                        | Nama ruangan dan status tiap barang               | Bahan lampu di panel                                          |
| `kenaliKartu`         | Panel, nomor kartu           | NIS dan nama, gagal 404                           | Mencari pemilik kartu                                         |
| `laporDariPanel`      | Panel, nomor kartu, kategori | Hasil dan jumlah siswa, gagal 400, 404, atau 409  | [Fungsi inti nomor 11](#11-laporan-dari-panel-lapordaripanel) |
| `ambilLaporanAktif`   | Id ruangan                   | Laporan yang belum Selesai, beserta NIS yang ikut | Dipakai `statusPanel` dan `laporDariPanel`                    |
| `cariPemilikKartu`    | Nomor kartu                  | NIS dan nama, atau kosong                         | Dipakai `kenaliKartu`                                         |

### Modul `dashboard` dan `health`

"Rentang" adalah waktu mulai dan waktu akhir.

| Fungsi                  | Input                        | Output                                | Gunanya                               |
| ----------------------- | ---------------------------- | ------------------------------------- | ------------------------------------- |
| `susunDashboard`        | Waktu sekarang, jumlah bulan | Semua angka dan daftar di dashboard   | Isi halaman Dashboard                 |
| `susunLaporan`          | Bulan, rentang               | Ringkasan dan daftar laporan sebulan  | Laporan bulanan yang dicetak          |
| `hitungYangAktif`       | Tidak ada                    | Jumlah Menunggu dan Proses            | Angka di atas dashboard               |
| `ambilMenungguTerlama`  | Waktu sekarang               | Laporan dan umurnya, atau `null`      | Yang paling lama belum ditangani      |
| `hitungMasukPerBulan`   | Rentang                      | Jumlah tiap bulan                     | Grafik laporan masuk                  |
| `hitungSelesai`         | Rentang                      | Jumlah                                | Angka "selesai minggu ini"            |
| `hitungSelesaiPerBulan` | Rentang                      | Jumlah dan rata-rata hari tiap bulan  | Grafik laporan selesai                |
| `hitungPerStatus`       | Rentang                      | Jumlah tiap status                    | Rincian di laporan bulanan            |
| `hitungPerKategori`     | Rentang                      | Jumlah tiap kategori, termasuk yang 0 | Grafik kategori                       |
| `ambilRuanganTersering` | Rentang, jumlah baris        | Ruangan dan jumlah laporannya         | Ruangan yang paling sering dilaporkan |
| `pingDatabase`          | Tidak ada                    | Tidak ada, gagal kalau database mati  | Dipakai `GET /health`                 |

## Fungsi penting di web, HP, ML, dan panel tiruan

Komponen yang hanya mengatur tampilan tidak ditulis di sini.

### Web

Letak file dihitung dari `web/src/`.

| Fungsi              | Letak                                   | Input                            | Output                                      | Gunanya                                                                |
| ------------------- | --------------------------------------- | -------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------- |
| `ambil`             | `lib/api-server.ts`                     | Alamat API                       | Isi jawaban                                 | Mengambil data di server web, sebelum halaman dikirim ke browser       |
| `wajibRole`         | `lib/api-server.ts`                     | Role                             | Akun yang login                             | Mengalihkan yang belum login atau salah role                           |
| `kirim`             | `lib/api-browser.ts`                    | Method, alamat API, isi          | Isi `data`, atau error `GagalApi`           | Mengirim perubahan dari browser                                        |
| `pesanError`        | `lib/api-browser.ts`                    | Error                            | Pesan                                       | Tulisan error di form                                                  |
| `kirimLaporan`      | `features/aspirasi/form-lapor.tsx`      | Form yang dikirim                | Pindah ke halaman progres                   | Tombol Kirim. Kalau gagal, isiannya tetap ada                          |
| `useTebakan`        | `features/aspirasi/use-tebakan.ts`      | Foto                             | Kategori tebakan, masih menunggu atau tidak | Meminta tebakan tiap kali foto berganti                                |
| `ambilLaporanAktif` | `features/aspirasi/laporan-aktif.ts`    | Id ruangan                       | Laporan sendiri dan milik siswa lain        | Bahan pengingat laporan yang sama                                      |
| `useDukungan`       | `features/dukungan/use-dukungan.ts`     | Laporan siswa lain               | Jumlah, sudah ikut, fungsi tekan            | Tombol "Saya juga"                                                     |
| `susunLangkah`      | `features/aspirasi/langkah.ts`          | Laporan dan historinya           | Daftar langkah                              | Garis waktu di halaman progres                                         |
| `bacaFilter`        | `features/aspirasi/filter.ts`           | Alamat halaman                   | Filter yang terisi                          | Filter tetap ada saat halaman dimuat ulang                             |
| `susunQuery`        | `features/aspirasi/filter.ts`           | Filter, nomor halaman            | Teks alamat                                 | Tautan halaman berikutnya dan unduhan                                  |
| `PantauPerubahan`   | `features/admin/pantau-perubahan.tsx`   | Alamat API                       | Tidak ada tampilan                          | Memuat ulang halaman kalau jawabannya berubah, diperiksa tiap 10 detik |
| `FormPerangkat`     | `features/perangkat/form-perangkat.tsx` | Panel atau `null`, daftar gedung | Kunci baru, tampil sekali                   | Dialog tambah panel dan ganti kunci                                    |
| `TeksSalin`         | `components/teks-salin.tsx`             | Teks                             | Teks dan tombol salin                       | Menyalin kunci dan nomor kartu, juga kalau web dibuka lewat alamat IP  |
| `gambarDenah`       | `features/denah/denah.ts`               | Ruangan, lantai, ukuran gambar   | Bidang dan letak label                      | Menghitung bentuk gedung dari urutan ruangan                           |
| `pilihDenah`        | `features/denah/pilihan.ts`             | Semua gedung, alamat halaman     | Gedung, lantai, dan ruangan terpilih        | Menentukan denah yang tampil                                           |

### Aplikasi HP

Letak file dihitung dari `mobile/src/`. `gambarDenah`, `susunLangkah`,
`ambilLaporanAktif`, `useTebakan`, dan `useDukungan` juga ada di sini dengan tugas yang
sama seperti di web.

| Fungsi         | Letak               | Input                   | Output                               | Gunanya                                                   |
| -------------- | ------------------- | ----------------------- | ------------------------------------ | --------------------------------------------------------- |
| `panggil`      | `lib/api.ts`        | Method, alamat API, isi | Isi jawaban, atau error `GagalApi`   | Semua permintaan ke backend, dengan token dan batas waktu |
| `sumberFoto`   | `lib/api.ts`        | `id_aspirasi`           | Alamat foto dan token                | Menampilkan foto yang butuh login                         |
| `ambilFoto`    | `lib/foto.ts`       | Kamera atau galeri      | Alamat foto di HP, atau `null`       | Memilih foto dan mengecilkannya sebelum dikirim           |
| `simpanSesi`   | `lib/simpanan.ts`   | Token dan siswa         | Tidak ada                            | Menyimpan login di penyimpanan aman HP                    |
| `bacaSesi`     | `lib/simpanan.ts`   | Tidak ada               | Token dan siswa, atau `null`         | Tidak perlu login lagi saat aplikasi dibuka               |
| `useSesi`      | `lib/sesi.tsx`      | Tidak ada               | Siswa, fungsi masuk dan keluar       | Dipakai semua layar untuk tahu siapa yang login           |
| `useMuat`      | `hooks/use-muat.ts` | Fungsi pengambil data   | Data, pesan gagal, fungsi muat ulang | Mengambil data layar, dan mengulangnya saat layar dibuka  |
| `kirimLaporan` | `app/lapor.tsx`     | Tidak ada               | Pindah ke layar progres              | Tombol Kirim di aplikasi HP                               |

### Server ML

Letak file dihitung dari `ml/`. Cara melatih dan hasilnya ada di
[ml/README.md](../ml/README.md).

| Fungsi             | Letak                | Input                       | Output                               | Gunanya                                                            |
| ------------------ | -------------------- | --------------------------- | ------------------------------------ | ------------------------------------------------------------------ |
| `predict`          | `api.py`             | Foto                        | Kelas, keyakinan, dan yakin          | Menebak kategori. Dipanggil `tebakKategori` di backend             |
| `buka_foto`        | `api.py`             | Isi file                    | Gambar 224 x 224, gagal 400 atau 413 | Menolak file rusak dan foto yang terlalu besar                     |
| `siapkan_gambar`   | `gambar.py`          | Gambar                      | Gambar RGB 224 x 224                 | Dipakai saat melatih dan menebak, supaya perlakuannya sama         |
| `buang_kembar`     | `siapkan_dataset.py` | Daftar foto                 | Foto tanpa kembaran                  | Foto yang sama tidak masuk ke data latih dan data uji              |
| `buat_model`       | `latih.py`           | Jumlah kelas                | Model                                | Memakai MobileNetV2 yang sudah pernah dilatih                      |
| `pilih_batas_ragu` | `latih.py`           | Keyakinan dan jawaban benar | Batas keyakinan                      | Tebakan yang ditampilkan paling sedikit 95% benar di data validasi |
| `hitung`           | `evaluasi.py`        | Jawaban dan tebakan         | Akurasi, precision, recall, F1       | Menilai model                                                      |
| `periksa_syarat`   | `bandingkan.py`      | Hasil model lama dan baru   | Empat syarat, terpenuhi atau tidak   | Memutuskan model baru dipakai atau tidak                           |

### Panel tiruan

Semuanya ada di `iot/panel-tiruan.ts`. Cara menjalankannya ada di
[iot/README.md](../iot/README.md#menjalankan-panel-tiruan).

| Fungsi           | Input           | Output                        | Gunanya                                                         |
| ---------------- | --------------- | ----------------------------- | --------------------------------------------------------------- |
| `bacaEnv`        | Nama variabel   | Isinya, atau program berhenti | Membaca alamat backend dan kunci alat                           |
| `minta`          | Alamat API, isi | Data, atau pesan gagal        | Semua permintaan ke backend, dengan kunci alat dan batas waktu  |
| `ambilStatus`    | Tidak ada       | Tidak ada                     | Mengambil status untuk lampu, dan menulis tersambung atau tidak |
| `pantauStatus`   | Tidak ada       | Tidak pernah selesai          | Memanggil `ambilStatus` tiap 5 detik                            |
| `tempelKartu`    | Nomor kartu     | Tidak ada                     | Mencari pemilik kartu, lalu memberi waktu untuk menekan tombol  |
| `tekanTombol`    | Tombol          | Tidak ada                     | Mengirim laporan untuk barang itu                               |
| `mulaiSesi`      | Nomor kartu     | Tidak ada                     | Menyalakan lampu hijau selama 15 detik                          |
| `tolak`          | Alasannya       | Tidak ada                     | Menyalakan lampu merah selama 1 detik                           |
| `tampilkanLampu` | Tidak ada       | Tidak ada                     | Menulis keadaan semua lampu kalau ada yang berubah              |
