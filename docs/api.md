# API

Base URL: `http://localhost:4000/api/v1`. Dari browser, alamat yang sama bisa
dipanggil lewat `http://localhost:3000/api/v1`. Aplikasi HP dan panel di ruangan
memanggil port 4000 di alamat IP laptop.

## Aturan umum

- Body dan response berupa JSON, kecuali kirim aspirasi dan tebakan kategori
  (`multipart/form-data`), foto (gambar), dan unduhan daftar (CSV).
- Response sukses dibungkus `data`. Daftar yang dibagi per halaman juga membawa
  `meta`.
- Response gagal berbentuk `{ "message": "..." }`.
- Waktu dikirim dalam format ISO 8601 UTC. Filter tanggal dan bulan, dan hitungan
  hari, memakai WIB.

| Kode | Arti                                                                 |
| ---- | -------------------------------------------------------------------- |
| 200  | Berhasil                                                             |
| 201  | Data berhasil dibuat                                                 |
| 400  | Input salah                                                          |
| 401  | Belum login, sesi habis, login gagal, atau kunci alat salah          |
| 403  | Role tidak berhak                                                    |
| 404  | Data tidak ada, atau bukan milik siswa yang login                    |
| 409  | Bentrok dengan data yang ada, misalnya nama dobel atau masih dipakai |
| 413  | Foto lebih dari 8 MB                                                 |
| 500  | Kesalahan di server                                                  |

## Daftar endpoint

| Method | Path                      | Role           | Fungsi                                     |
| ------ | ------------------------- | -------------- | ------------------------------------------ |
| GET    | `/health`                 | Semua          | Cek backend dan database                   |
| POST   | `/auth/login/siswa`       | Semua          | Login siswa                                |
| POST   | `/auth/login/admin`       | Semua          | Login admin                                |
| POST   | `/auth/logout`            | Semua          | Hapus cookie login                         |
| GET    | `/auth/me`                | Siswa, Admin   | Data akun yang sedang login                |
| GET    | `/kategori`               | Siswa, Admin   | Daftar kategori                            |
| POST   | `/kategori`               | Admin          | Tambah kategori                            |
| PUT    | `/kategori/:id`           | Admin          | Ubah kategori                              |
| DELETE | `/kategori/:id`           | Admin          | Hapus kategori                             |
| POST   | `/tebakan`                | Siswa          | Menebak kategori dari foto                 |
| GET    | `/siswa`                  | Admin          | Daftar siswa                               |
| POST   | `/siswa`                  | Admin          | Tambah siswa                               |
| PUT    | `/siswa/:nis`             | Admin          | Ubah siswa                                 |
| DELETE | `/siswa/:nis`             | Admin          | Hapus siswa                                |
| GET    | `/ruangan`                | Siswa, Admin   | Semua gedung beserta ruangannya            |
| GET    | `/ruangan/denah`          | Siswa, Admin   | Sama, ditambah keadaan tiap ruangan        |
| POST   | `/ruangan/gedung`         | Admin          | Tambah gedung                              |
| PUT    | `/ruangan/gedung/:id`     | Admin          | Ganti nama gedung                          |
| POST   | `/ruangan`                | Admin          | Tambah satu ruangan                        |
| POST   | `/ruangan/kelas`          | Admin          | Tambah kelas bernomor, dari nomor sampai   |
| POST   | `/ruangan/lorong`         | Admin          | Tambah lorong                              |
| DELETE | `/ruangan/sisi`           | Admin          | Kosongkan satu sisi                        |
| PUT    | `/ruangan/:id`            | Admin          | Ganti nama dan label ruangan               |
| PATCH  | `/ruangan/:id/urutan`     | Admin          | Geser ruangan satu langkah                 |
| DELETE | `/ruangan/:id`            | Admin          | Hapus ruangan atau lorong                  |
| GET    | `/perangkat`              | Admin          | Daftar panel                               |
| POST   | `/perangkat`              | Admin          | Tambah panel dan buat kuncinya             |
| POST   | `/perangkat/:id/kunci`    | Admin          | Ganti kunci panel                          |
| DELETE | `/perangkat/:id`          | Admin          | Hapus panel                                |
| GET    | `/panel`                  | Alat           | Nama ruangan dan status tiap barang        |
| POST   | `/panel/kartu`            | Alat           | Memeriksa kartu siswa                      |
| POST   | `/panel/laporan`          | Alat           | Melapor, atau ikut di laporan yang ada     |
| POST   | `/aspirasi`               | Siswa          | Kirim aspirasi                             |
| GET    | `/aspirasi/saya`          | Siswa          | Daftar aspirasi milik sendiri              |
| GET    | `/aspirasi/sekitar`       | Siswa          | Aspirasi aktif siswa lain, tanpa identitas |
| GET    | `/aspirasi`               | Admin          | Daftar semua aspirasi dengan filter        |
| GET    | `/aspirasi/unduh`         | Admin          | Daftar yang sama sebagai file CSV          |
| GET    | `/aspirasi/penanda`       | Admin          | Penanda perubahan untuk pembaruan otomatis |
| GET    | `/aspirasi/:id`           | Pemilik, Admin | Detail aspirasi dan historinya             |
| GET    | `/aspirasi/:id/foto`      | Pemilik, Admin | Foto aspirasi                              |
| PUT    | `/aspirasi/:id/dukungan`  | Siswa          | Ikut mendukung ("Saya juga")               |
| DELETE | `/aspirasi/:id/dukungan`  | Siswa          | Batal mendukung                            |
| POST   | `/aspirasi/:id/penilaian` | Pemilik        | Menilai hasil perbaikan                    |
| PATCH  | `/aspirasi/:id/status`    | Admin          | Ubah status dan isi umpan balik            |
| POST   | `/aspirasi/:id/progres`   | Admin          | Tambah catatan progres                     |
| GET    | `/kabar`                  | Siswa          | Kabar dari admin                           |
| POST   | `/kabar/dibaca`           | Siswa          | Tandai semua kabar sudah dibaca            |
| GET    | `/dashboard`              | Admin          | Ringkasan dan tren                         |
| GET    | `/dashboard/laporan`      | Admin          | Data laporan bulanan untuk dicetak         |

`:id` di `/aspirasi` adalah `id_aspirasi`, dan di `/perangkat` adalah
`id_perangkat`. Alat adalah panel di ruangan.

## Autentikasi

Ada dua cara membawa token login:

| Klien       | Cara                                   | Berlaku |
| ----------- | -------------------------------------- | ------- |
| Web         | Cookie `token` yang httpOnly, otomatis | 8 jam   |
| Aplikasi HP | Header `Authorization: Bearer <token>` | 30 hari |

Kalau keduanya dikirim, header yang dipakai. CORS hanya mengizinkan
`http://localhost:8081`, yaitu aplikasi HP yang dibuka di browser lewat
`expo start --web`.

Panel di ruangan tidak login. Tiap permintaannya membawa header
`X-Kunci-Alat: <kunci>`, yang berlaku sampai kuncinya diganti atau panelnya dihapus.
Kunci alat hanya bisa dipakai di `/panel`, dan token siswa atau admin tidak bisa
dipakai di sana.

Kuncinya dibuat server dari 32 byte acak dan ditulis sebagai 64 karakter
heksadesimal. Yang disimpan hanya hash SHA-256-nya. Password memakai hash yang lambat
karena bisa ditebak. Kunci alat acak dan panjang, jadi tidak bisa ditebak dan
SHA-256 cukup.

### POST /auth/login/siswa

```json
{ "nis": "0051234501", "password": "siswa123" }
```

Response 200:

```json
{
  "data": {
    "role": "siswa",
    "nis": "0051234501",
    "nama": "Adi Pratama",
    "kelas": "XII RPL 1"
  }
}
```

Dengan header `X-Klien: mobile`, `data` ditambah `token` dan cookie tidak dibuat.
Aplikasi HP menyimpan token itu di penyimpanan aman milik sistem.

Response 401, pesannya sama untuk akun tidak ada dan password salah:

```json
{ "message": "NIS atau password salah" }
```

### POST /auth/login/admin

```json
{ "username": "admin", "password": "admin123" }
```

Response 200:

```json
{
  "data": {
    "role": "admin",
    "id_admin": 1,
    "username": "admin",
    "nama": "Petugas Sarana"
  }
}
```

### POST /auth/logout

Response 200: `{ "data": null }`

### GET /auth/me

Response 200 sama dengan response login sesuai role.

## Kategori

### GET /kategori

```json
{ "data": [{ "id_kategori": 1, "ket_kategori": "AC" }] }
```

### POST /kategori dan PUT /kategori/:id

```json
{ "ket_kategori": "Papan Tulis" }
```

Response 201 (tambah) atau 200 (ubah):

```json
{ "data": { "id_kategori": 6, "ket_kategori": "Papan Tulis" } }
```

Response 409: `{ "message": "Kategori \"Papan Tulis\" sudah ada" }`

### DELETE /kategori/:id

Response 200: `{ "data": null }`

Response 409:

```json
{ "message": "Kategori masih dipakai aspirasi, jadi tidak bisa dihapus" }
```

## Tebakan kategori

### POST /tebakan

`multipart/form-data` dengan satu isian:

| Field  | Wajib | Aturan                             |
| ------ | ----- | ---------------------------------- |
| `foto` | Ya    | JPG, PNG, atau WebP, maksimal 8 MB |

Response 200:

```json
{ "data": { "id_kategori": 1, "ket_kategori": "AC" } }
```

Response 200 tanpa tebakan:

```json
{ "data": null }
```

`data` bernilai null kalau:

- modelnya ragu, atau mengenalinya sebagai benda lain
- server ML mati, membalas error, atau tidak menjawab dalam 5 detik
- kategorinya sudah dihapus atau diganti namanya oleh admin

Ketiganya bukan error, karena siswa tetap bisa memilih kategori sendiri. Foto yang
bukan gambar dibalas 400, dan yang lebih dari 8 MB dibalas 413.

Fotonya tidak disimpan.

### Server ML

Program terpisah di folder `ml/`, jalan di `http://127.0.0.1:8000`. Hanya backend
yang memanggilnya, jadi alamat ini tidak bisa dibuka dari HP atau laptop lain.

| Method | Path       | Isi                                       | Response                                              |
| ------ | ---------- | ----------------------------------------- | ----------------------------------------------------- |
| GET    | `/health`  | -                                         | `{ "status": "ok" }`                                  |
| POST   | `/predict` | `file`, satu foto (`multipart/form-data`) | `{ "kelas": "ac", "keyakinan": 0.97, "yakin": true }` |

`kelas` berisi `ac`, `lampu`, `meja_kursi`, `proyektor`, atau `benda_lain`.
`keyakinan` bernilai 0 sampai 1. `yakin` bernilai false kalau `keyakinan` di bawah
batas ragu, atau kalau `kelas` berisi `benda_lain`. Model yang dipakai sekarang hanya
punya empat kelas pertama. Alasannya ada di
[ml/README.md](../ml/README.md#percobaan-kelas-kelima).

## Siswa

### GET /siswa

Query `cari` (opsional) mencocokkan sebagian NIS, nama, atau kelas.

```json
{
  "data": [
    {
      "nis": "0051234501",
      "nama": "Adi Pratama",
      "kelas": "XII RPL 1",
      "uid_kartu": "01:02:03:04"
    }
  ]
}
```

`uid_kartu` bernilai null kalau siswanya belum punya kartu. Isian ini hanya ada di
`/siswa`, yang hanya bisa dibuka admin.

### POST /siswa

```json
{
  "nis": "0051234506",
  "nama": "Fajar Nugroho",
  "kelas": "XI TKJ 2",
  "password": "siswa123",
  "uid_kartu": "0a 1b 2c 3d"
}
```

Password minimal 8 karakter. Response 201 berisi data siswa tanpa password. NIS
yang sudah terdaftar dibalas 409.

`uid_kartu` opsional, berisi 4 sampai 10 pasang angka atau huruf A-F. Pemisahnya
boleh titik dua, spasi, tanda hubung, atau tidak ada. Yang disimpan selalu berbentuk
`0A:1B:2C:3D`. Kartu yang sudah dipakai siswa lain dibalas 409.

### PUT /siswa/:nis

NIS tidak bisa diubah. `password` opsional, kalau tidak dikirim password lama
tetap dipakai. `uid_kartu` yang kosong atau tidak dikirim berarti kartunya dilepas
dari siswa itu.

```json
{
  "nama": "Fajar Nugroho",
  "kelas": "XII TKJ 2",
  "uid_kartu": "0A:1B:2C:3D"
}
```

### DELETE /siswa/:nis

Response 200: `{ "data": null }`. Siswa yang punya aspirasi dibalas 409.

## Ruangan

### GET /ruangan

Gedung diurutkan dari yang pertama dibuat. Ruangan diurutkan lantai, sisi, lalu
urutan. `nama` dan `label` kosong berarti lorong.

```json
{
  "data": [
    {
      "id_gedung": 1,
      "nama": "Gedung 1",
      "ruangan": [
        {
          "id_ruangan": 1,
          "lantai": 1,
          "sisi": "atas",
          "urutan": 1,
          "nama": "Ruang TU",
          "label": "TU",
          "datar": false
        }
      ]
    }
  ]
}
```

### GET /ruangan/denah

Bentuknya sama, dan tiap ruangan ditambah tiga isian:

```json
{ "status": "Menunggu", "jumlah_aktif": 2, "hari_terlama": 40 }
```

| Isian          | Arti                                                                              |
| -------------- | --------------------------------------------------------------------------------- |
| `status`       | `Menunggu` kalau ada satu saja yang Menunggu, lalu `Proses`, lalu null            |
| `jumlah_aktif` | Jumlah aspirasi yang belum Selesai                                                |
| `hari_terlama` | Umur aspirasi aktif yang paling lama, dalam hari. Null kalau tidak ada yang aktif |

### POST /ruangan/gedung dan PUT /ruangan/gedung/:id

```json
{ "nama": "Gedung 3" }
```

Response 201 (tambah) atau 200 (ganti nama) berisi `id_gedung` dan `nama`. Nama
yang sudah dipakai dibalas 409.

### POST /ruangan

```json
{
  "id_gedung": 1,
  "lantai": 2,
  "sisi": "bawah",
  "nama": "Laboratorium Bahasa",
  "label": "Bahasa"
}
```

| Field       | Wajib | Aturan                                                                          |
| ----------- | ----- | ------------------------------------------------------------------------------- |
| `id_gedung` | Ya    | Gedung yang terdaftar                                                           |
| `lantai`    | Ya    | 1 sampai 10                                                                     |
| `sisi`      | Ya    | `atas`, `kanan`, `bawah`, `kiri`, `tengah`, atau `luar`                         |
| `nama`      | Ya    | Maksimal 30 karakter                                                            |
| `label`     | Tidak | Tulisan di denah, maksimal 10 karakter. Wajib kalau nama lebih dari 10 karakter |
| `datar`     | Tidak | true untuk tempat terbuka di sisi `luar`. Sisi `tengah` selalu datar            |

Sisi `tengah` dan `luar` hanya ada di lantai 1, dan `tengah` hanya bisa diisi
satu. Ruangan baru masuk ke urutan terakhir.

Response 201 berisi ruangan yang tersimpan. Response 409 menyebut nama yang dobel:

```json
{ "message": "Lab RPL sudah ada di Gedung 1. Ganti nama atau nomornya" }
```

### POST /ruangan/kelas

Menambah beberapa kelas sekaligus, maksimal 12, dalam satu transaksi.

```json
{ "id_gedung": 1, "lantai": 1, "sisi": "bawah", "dari": 28, "sampai": 29 }
```

Response 201 berisi daftar ruangan baru, bernama `Ruang 28` dan `Ruang 29`. Kalau
satu nomor saja sudah ada, tidak ada yang disimpan:

```json
{
  "message": "Ruang 28, Ruang 29 sudah ada di Gedung 1. Ganti nama atau nomornya"
}
```

### POST /ruangan/lorong

```json
{ "id_gedung": 1, "lantai": 1, "sisi": "bawah" }
```

Response 201 berisi petak lorong yang baru.

### PUT /ruangan/:id

```json
{ "nama": "Perpustakaan Baru", "label": "Perpus" }
```

`lokasi` di aspirasi yang sudah terkirim tidak ikut berubah. Lorong yang diberi
nama berubah jadi ruangan biasa.

### PATCH /ruangan/:id/urutan

`geser` bernilai `-1` (ke arah awal) atau `1` (ke arah akhir).

```json
{ "geser": -1 }
```

Response 200 berisi semua ruangan di sisi itu sesuai urutan baru. Ruangan yang
sudah di ujung tidak berpindah.

### DELETE /ruangan/:id

Response 200: `{ "data": null }`. Urutan yang tersisa dirapikan jadi 1, 2, 3.

Response 409:

```json
{
  "message": "Ruang 4 sudah dipakai aspirasi, jadi tidak bisa dihapus. Namanya masih bisa diganti"
}
```

### DELETE /ruangan/sisi

Query `id_gedung`, `lantai`, dan `sisi`, semuanya wajib. Contoh:
`/ruangan/sisi?id_gedung=1&lantai=1&sisi=bawah`.

Response 200: `{ "data": null }`. Kalau ada ruangan yang sudah dipakai aspirasi,
tidak ada yang dihapus dan responsenya 409.

## Perangkat

Dipakai admin untuk mengelola panel di ruangan.

### GET /perangkat

```json
{
  "data": [
    {
      "id_perangkat": 1,
      "id_ruangan": 31,
      "nama_ruangan": "Ruang 13",
      "lokasi": "Ruang 13, Gedung 1 lantai 3",
      "tersambung": true,
      "terakhir_aktif": "2026-12-25T03:00:00.000Z",
      "kartu_asing": "AA:BB:CC:DD",
      "kartu_asing_pada": "2026-12-25T02:58:00.000Z"
    }
  ]
}
```

| Isian            | Arti                                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------------------- |
| `tersambung`     | true kalau panelnya menghubungi backend dalam 30 detik terakhir                                         |
| `terakhir_aktif` | Null kalau panelnya belum pernah menghubungi backend                                                    |
| `kartu_asing`    | Kartu terakhir yang ditempelkan tapi belum terdaftar. Null kalau tidak ada atau sudah didaftarkan admin |

### POST /perangkat

```json
{ "id_ruangan": 31 }
```

Response 201:

```json
{ "data": { "id_perangkat": 1, "kunci": "<64 karakter>" } }
```

`kunci` hanya ada di balasan ini. Ruangan yang tidak ada atau berupa lorong dibalas
400, dan ruangan yang sudah punya panel dibalas 409.

### POST /perangkat/:id/kunci

Tanpa body. Response 200 berisi kunci baru, bentuknya sama dengan `POST /perangkat`.
Kunci yang lama langsung ditolak.

### DELETE /perangkat/:id

Response 200: `{ "data": null }`. Kuncinya langsung ditolak. Laporan yang pernah
dikirim lewat panel itu tidak ikut terhapus.

## Panel

Dipanggil alatnya, dengan header `X-Kunci-Alat`. Kunci yang kosong, salah, atau sudah
diganti dibalas 401. Tiap permintaan yang kuncinya benar mengisi `terakhir_aktif`.

Ruangannya diambil dari data panel, bukan dari isi permintaan. Balasannya dibuat
pendek supaya mudah dibaca ESP32, dan tidak memuat data siswa selain nama pemilik
kartunya.

### GET /panel

```json
{
  "data": {
    "ruangan": "Ruang 13",
    "status": {
      "ac": "Menunggu",
      "lampu": null,
      "proyektor": "Proses",
      "meja_kursi": null
    }
  }
}
```

Null berarti tidak ada laporan aktif, atau kategorinya sudah dihapus atau diganti
namanya oleh admin. Kalau ada beberapa laporan aktif untuk barang yang sama, yang
dipakai satu: yang Proses dulu, lalu yang paling lama.

### POST /panel/kartu

```json
{ "uid": "01:02:03:04" }
```

Response 200:

```json
{ "data": { "nama": "Adi Pratama" } }
```

Kartu yang belum terdaftar dibalas 404, dan nomornya disimpan di `kartu_asing` milik
panel itu. Bentuk `uid` sama dengan `uid_kartu` di data siswa.

### POST /panel/laporan

```json
{ "uid": "01:02:03:04", "barang": "ac" }
```

`barang` berisi `ac`, `lampu`, `proyektor`, atau `meja_kursi`, sama dengan nama kelas
di [server ML](#server-ml).

Response 201 kalau barang itu belum punya laporan aktif, jadi laporannya dibuat:

```json
{ "data": { "hasil": "dilaporkan", "jumlah": 1 } }
```

Response 200 kalau laporannya sudah ada, jadi siswa ikut di sana seperti "Saya juga":

```json
{ "data": { "hasil": "ikut", "jumlah": 2 } }
```

`jumlah` menghitung pelapor dan semua siswa yang ikut.

| Kode | Kapan                                                                                               |
| ---- | --------------------------------------------------------------------------------------------------- |
| 400  | `uid` atau `barang` salah, atau kategorinya sudah dihapus atau diganti namanya                      |
| 404  | Kartunya belum terdaftar. Nomornya disimpan seperti di `POST /panel/kartu`                          |
| 409  | Siswa itu sudah melapor atau ikut di salah satu laporan aktif barang itu, di panel atau di aplikasi |

Laporan dari panel dikerjakan satu per satu. Kalau permintaan yang sama terkirim dua
kali karena WiFi putus, yang kedua dibalas 409, jadi laporannya tidak dobel.

## Aspirasi

### POST /aspirasi

`multipart/form-data`:

| Field         | Wajib | Aturan                               |
| ------------- | ----- | ------------------------------------ |
| `id_kategori` | Ya    | Kategori yang terdaftar              |
| `id_ruangan`  | Ya    | Ruangan yang terdaftar, bukan lorong |
| `ket`         | Ya    | Maksimal 500 karakter                |
| `foto`        | Tidak | JPG, PNG, atau WebP, maksimal 8 MB   |

`lokasi` ditulis server dari data ruangan.

Response 201:

```json
{ "data": { "id_aspirasi": 16 } }
```

### GET /aspirasi/saya

Query: `halaman`, `per_halaman`. Bentuk response sama dengan `GET /aspirasi`.

### GET /aspirasi

Semua query opsional dan bisa digabung:

| Query         | Contoh       | Arti                                 |
| ------------- | ------------ | ------------------------------------ |
| `tanggal`     | `2026-12-05` | Dikirim pada tanggal itu             |
| `bulan`       | `2026-12`    | Dikirim pada bulan itu               |
| `nis`         | `0051234501` | Dikirim siswa itu                    |
| `id_kategori` | `2`          | Berkategori itu                      |
| `id_ruangan`  | `4`          | Terjadi di ruangan itu               |
| `status`      | `Proses`     | `Menunggu`, `Proses`, atau `Selesai` |
| `halaman`     | `1`          | Mulai dari 1                         |
| `per_halaman` | `10`         | 1 sampai 100, bawaannya 10           |

Response 200, diurutkan dari yang terbaru:

```json
{
  "data": [
    {
      "id_aspirasi": 12,
      "nis": "0051234501",
      "nama_siswa": "Adi Pratama",
      "kelas": "XII RPL 1",
      "id_kategori": 2,
      "ket_kategori": "Lampu",
      "id_ruangan": 13,
      "nama_ruangan": "Lab RPL",
      "label_ruangan": "Lab RPL",
      "lokasi": "Lab RPL, Gedung 1 lantai 3",
      "ket": "Dua lampu di baris belakang mati",
      "ada_foto": false,
      "dibuat_pada": "2026-12-05T01:00:00.000Z",
      "status": "Proses",
      "feedback": "Lampu pengganti sedang dibeli",
      "diperbarui_pada": "2026-12-06T03:00:00.000Z",
      "dinilai_beres_pada": null,
      "jumlah_dukungan": 4
    }
  ],
  "meta": { "total": 1, "halaman": 1, "per_halaman": 10 }
}
```

`nama_ruangan` mengikuti nama terbaru. Tiga isian tentang ruangan bernilai null
di aspirasi lama yang belum punya ruangan.

### GET /aspirasi/sekitar

Aspirasi siswa lain yang belum Selesai, dari yang paling banyak didukung. Query
opsional: `id_ruangan`, `halaman`, `per_halaman`.

```json
{
  "data": [
    {
      "id_aspirasi": 4,
      "id_ruangan": 11,
      "nama_ruangan": "Ruang 4",
      "label_ruangan": "4",
      "lokasi": "Ruang 4, Gedung 1 lantai 1",
      "id_kategori": 1,
      "ket_kategori": "AC",
      "ket": "AC menyala tapi tidak dingin",
      "dibuat_pada": "2026-12-03T01:00:00.000Z",
      "status": "Menunggu",
      "jumlah_dukungan": 3,
      "sudah_ikut": false
    }
  ],
  "meta": { "total": 1, "halaman": 1, "per_halaman": 10 }
}
```

Nama, NIS, kelas, foto, umpan balik, dan histori pelapor tidak pernah ikut.

Dipakai juga oleh pengingat di form lapor. Laporan milik sendiri diambil dari
`GET /aspirasi/saya`.

### GET /aspirasi/unduh

Query filternya sama dengan `GET /aspirasi`, tanpa pembagian halaman. Response
200 berupa file CSV (UTF-8 dengan BOM). Isian yang diawali `=`, `+`, `-`, atau
`@` diberi tanda kutip satu di depan, supaya Excel tidak menjalankannya sebagai
rumus.

Excel membuang nol di depan NIS kalau filenya dibuka langsung. Supaya utuh, buka
lewat **Data > From Text/CSV** dan pilih jenis kolom Text.

### GET /aspirasi/penanda

```json
{ "data": { "penanda": "33-12-1766534400" } }
```

Isinya berubah kalau ada aspirasi, status, catatan, penilaian, atau dukungan
baru. Halaman admin memeriksanya tiap 10 detik, dan memuat ulang data hanya kalau
penandanya berbeda.

### GET /aspirasi/:id

Satu data seperti di `GET /aspirasi`, ditambah `histori` yang diurutkan dari yang
paling lama. `nama_admin` kosong untuk baris dari siswa:

```json
{
  "data": {
    "id_aspirasi": 12,
    "status": "Proses",
    "jumlah_berulang": 3,
    "histori": [
      {
        "id_histori": 30,
        "status": "Menunggu",
        "catatan": null,
        "nama_admin": null,
        "dibuat_pada": "2026-12-05T01:00:00.000Z"
      },
      {
        "id_histori": 31,
        "status": "Proses",
        "catatan": "Lampu pengganti sedang dibeli",
        "nama_admin": "Petugas Sarana",
        "dibuat_pada": "2026-12-06T03:00:00.000Z"
      }
    ]
  }
}
```

`jumlah_berulang` hanya dikirim ke admin. Isinya banyaknya laporan dengan ruangan
dan kategori yang sama, termasuk laporan ini, dalam 6 bulan sampai laporan ini
dikirim. Laporan sesudahnya tidak dihitung. Nilainya 1 untuk laporan lama tanpa
ruangan dan untuk kategori Lainnya.

Yang dihitung adalah laporannya, bukan barangnya. Ruangan dengan dua AC dihitung
bersama, karena laporan tidak mencatat AC yang mana.

### GET /aspirasi/:id/foto

Response 200 berupa gambar. Aspirasi tanpa foto dibalas 404.

### PUT dan DELETE /aspirasi/:id/dukungan

Tanpa body. Aman diulang: hasil akhirnya sama walaupun dikirim dua kali.

```json
{
  "data": { "id_aspirasi": 4, "jumlah_dukungan": 4, "sudah_ikut": true }
}
```

Response 409 kalau aspirasinya milik sendiri atau sudah Selesai.

### POST /aspirasi/:id/penilaian

```json
{ "beres": false, "alasan": "Kerannya menetes lagi" }
```

`alasan` wajib kalau `beres` bernilai false, maksimal 500 karakter. Statusnya
kembali ke Menunggu, umpan balik dikosongkan, dan alasannya masuk ke histori.
Response 200:

```json
{
  "data": {
    "id_aspirasi": 6,
    "status": "Menunggu",
    "dinilai_beres_pada": null
  }
}
```

Response 409 kalau aspirasi belum Selesai atau sudah dinilai beres.

### PATCH /aspirasi/:id/status

```json
{ "status": "Selesai", "feedback": "Dua lampu sudah diganti" }
```

`feedback` wajib untuk status Selesai. Response 200:

```json
{
  "data": {
    "id_aspirasi": 12,
    "status": "Selesai",
    "feedback": "Dua lampu sudah diganti",
    "diperbarui_pada": "2026-12-07T02:00:00.000Z"
  }
}
```

Response 409 kalau status tidak bergerak maju, atau aspirasi sudah Selesai.

### POST /aspirasi/:id/progres

```json
{ "catatan": "Teknisi datang besok pagi" }
```

Response 201 berisi baris histori yang baru. Status aspirasi tidak berubah.

## Kabar

### GET /kabar

30 kabar terbaru. `milik_sendiri` bernilai false untuk aspirasi yang didukung, dan
`catatan`-nya selalu null.

```json
{
  "data": [
    {
      "id_histori": 31,
      "id_aspirasi": 12,
      "milik_sendiri": true,
      "ket_kategori": "Lampu",
      "nama_ruangan": "Lab RPL",
      "label_ruangan": "Lab RPL",
      "lokasi": "Lab RPL, Gedung 1 lantai 3",
      "status": "Proses",
      "status_berubah": true,
      "catatan": "Lampu pengganti sedang dibeli",
      "dibuat_pada": "2026-12-06T03:00:00.000Z",
      "belum_dibaca": true
    }
  ],
  "meta": { "belum_dibaca": 1 }
}
```

`status_berubah` bernilai false untuk catatan progres. `meta.belum_dibaca`
menghitung semua kabar, bukan hanya yang ada di `data`.

### POST /kabar/dibaca

Response 200: `{ "data": null }`

## Dashboard

### GET /dashboard

Query `bulan_terakhir` bernilai `3` atau `6` (bawaan). Dipakai untuk `per_bulan`,
`per_kategori`, dan `ruangan_tersering`, termasuk bulan berjalan.

```json
{
  "data": {
    "bulan": "2026-12",
    "menunggu": 5,
    "proses": 3,
    "menunggu_terlama": {
      "id_aspirasi": 4,
      "nama_ruangan": "Ruang 4",
      "lokasi": "Ruang 4, Gedung 1 lantai 1",
      "hari": 40
    },
    "selesai_minggu_ini": 1,
    "masuk_bulan_ini": 32,
    "selesai_bulan_ini": 24,
    "rata_rata_hari": { "bulan_ini": 4.2, "bulan_lalu": 5.3 },
    "per_bulan": [{ "bulan": "2026-07", "masuk": 14, "selesai": 12 }],
    "per_kategori": [{ "id_kategori": 1, "ket_kategori": "AC", "jumlah": 12 }],
    "ruangan_tersering": [
      { "id_ruangan": 11, "nama": "Ruang 4", "jumlah": 11 }
    ],
    "terbaru": []
  }
}
```

- `terbaru` berisi 5 aspirasi terakhir, bentuknya sama dengan `GET /aspirasi`.
- Lama penyelesaian dihitung dari aspirasi dikirim sampai terakhir kali
  diselesaikan. Nilainya null kalau belum ada yang selesai di bulan itu.
- Aspirasi yang dibuka lagi karena masih rusak tidak dihitung selesai.

### GET /dashboard/laporan

Query `bulan` wajib, contoh `2026-12`.

```json
{
  "data": {
    "bulan": "2026-12",
    "masuk": 32,
    "selesai": 24,
    "rata_rata_hari": 4.2,
    "per_status": [{ "status": "Menunggu", "jumlah": 5 }],
    "per_kategori": [{ "id_kategori": 1, "ket_kategori": "AC", "jumlah": 12 }],
    "aspirasi": []
  }
}
```

`per_status`, `per_kategori`, dan `aspirasi` berisi aspirasi yang dikirim di bulan
itu. `selesai` dan `rata_rata_hari` menghitung yang diselesaikan di bulan itu.
