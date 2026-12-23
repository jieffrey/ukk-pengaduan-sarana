# API

Base URL: `http://localhost:4000/api/v1`. Dari browser, alamat yang sama bisa
dipanggil lewat `http://localhost:3000/api/v1`.

## Aturan umum

- Body dan response berupa JSON, kecuali kirim aspirasi (`multipart/form-data`)
  dan foto (gambar).
- Login menghasilkan cookie `token` yang httpOnly. Cookie ini dikirim otomatis
  oleh browser, dan berlaku 8 jam.
- Response sukses dibungkus `data`. Daftar yang dibagi per halaman juga membawa
  `meta`.
- Response gagal berbentuk `{ "message": "..." }`.
- Waktu dikirim dalam format ISO 8601 UTC. Filter tanggal dan bulan memakai WIB.

| Kode | Arti                                                                 |
| ---- | -------------------------------------------------------------------- |
| 200  | Berhasil                                                             |
| 201  | Data berhasil dibuat                                                 |
| 400  | Input salah                                                          |
| 401  | Belum login, sesi habis, atau login gagal                            |
| 403  | Role tidak berhak                                                    |
| 404  | Data tidak ada, atau bukan milik siswa yang login                    |
| 409  | Bentrok dengan data yang ada, misalnya nama dobel atau masih dipakai |
| 413  | Foto lebih dari 5 MB                                                 |
| 500  | Kesalahan di server                                                  |

## Daftar endpoint

| Method | Path                    | Role           | Fungsi                              |
| ------ | ----------------------- | -------------- | ----------------------------------- |
| GET    | `/health`               | Semua          | Cek backend dan database            |
| POST   | `/auth/login/siswa`     | Semua          | Login siswa                         |
| POST   | `/auth/login/admin`     | Semua          | Login admin                         |
| POST   | `/auth/logout`          | Semua          | Hapus cookie login                  |
| GET    | `/auth/me`              | Siswa, Admin   | Data akun yang sedang login         |
| GET    | `/kategori`             | Siswa, Admin   | Daftar kategori                     |
| POST   | `/kategori`             | Admin          | Tambah kategori                     |
| PUT    | `/kategori/:id`         | Admin          | Ubah kategori                       |
| DELETE | `/kategori/:id`         | Admin          | Hapus kategori                      |
| GET    | `/siswa`                | Admin          | Daftar siswa                        |
| POST   | `/siswa`                | Admin          | Tambah siswa                        |
| PUT    | `/siswa/:nis`           | Admin          | Ubah siswa                          |
| DELETE | `/siswa/:nis`           | Admin          | Hapus siswa                         |
| POST   | `/aspirasi`             | Siswa          | Kirim aspirasi                      |
| GET    | `/aspirasi/saya`        | Siswa          | Daftar aspirasi milik sendiri       |
| GET    | `/aspirasi`             | Admin          | Daftar semua aspirasi dengan filter |
| GET    | `/aspirasi/:id`         | Pemilik, Admin | Detail aspirasi dan historinya      |
| GET    | `/aspirasi/:id/foto`    | Pemilik, Admin | Foto aspirasi                       |
| PATCH  | `/aspirasi/:id/status`  | Admin          | Ubah status dan isi umpan balik     |
| POST   | `/aspirasi/:id/progres` | Admin          | Tambah catatan progres              |
| GET    | `/dashboard`            | Admin          | Ringkasan bulan berjalan            |

`:id` adalah `id_aspirasi`.

## Autentikasi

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

## Siswa

### GET /siswa

Query `cari` (opsional) mencocokkan sebagian NIS, nama, atau kelas.

```json
{
  "data": [{ "nis": "0051234501", "nama": "Adi Pratama", "kelas": "XII RPL 1" }]
}
```

### POST /siswa

```json
{
  "nis": "0051234506",
  "nama": "Fajar Nugroho",
  "kelas": "XI TKJ 2",
  "password": "siswa123"
}
```

Password minimal 8 karakter. Response 201 berisi data siswa tanpa password. NIS
yang sudah terdaftar dibalas 409.

### PUT /siswa/:nis

NIS tidak bisa diubah. `password` opsional, kalau tidak dikirim password lama
tetap dipakai.

```json
{ "nama": "Fajar Nugroho", "kelas": "XII TKJ 2" }
```

### DELETE /siswa/:nis

Response 200: `{ "data": null }`. Siswa yang punya aspirasi dibalas 409.

## Aspirasi

### POST /aspirasi

`multipart/form-data`:

| Field         | Wajib | Aturan                             |
| ------------- | ----- | ---------------------------------- |
| `id_kategori` | Ya    | Kategori yang terdaftar            |
| `lokasi`      | Ya    | Maksimal 50 karakter               |
| `ket`         | Ya    | Maksimal 500 karakter              |
| `foto`        | Tidak | JPG, PNG, atau WebP, maksimal 5 MB |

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
      "lokasi": "Lab RPL 1",
      "ket": "Dua lampu di baris belakang mati",
      "ada_foto": false,
      "dibuat_pada": "2026-12-05T01:00:00.000Z",
      "status": "Proses",
      "feedback": "Lampu pengganti sedang dibeli",
      "diperbarui_pada": "2026-12-06T03:00:00.000Z"
    }
  ],
  "meta": { "total": 1, "halaman": 1, "per_halaman": 10 }
}
```

### GET /aspirasi/:id

Satu data seperti di atas, ditambah `histori` yang diurutkan dari yang paling
lama:

```json
{
  "data": {
    "id_aspirasi": 12,
    "status": "Proses",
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

### GET /aspirasi/:id/foto

Response 200 berupa gambar. Aspirasi tanpa foto dibalas 404.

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

## Dashboard

### GET /dashboard

`per_status` dan `per_kategori` menghitung aspirasi yang dikirim bulan ini.
`menunggu_terlama` berisi paling banyak lima aspirasi, dari bulan apa pun.

```json
{
  "data": {
    "bulan": "2026-12",
    "per_status": [
      { "status": "Menunggu", "jumlah": 3 },
      { "status": "Proses", "jumlah": 2 },
      { "status": "Selesai", "jumlah": 3 }
    ],
    "per_kategori": [{ "id_kategori": 1, "ket_kategori": "AC", "jumlah": 2 }],
    "menunggu_terlama": [
      {
        "id_aspirasi": 4,
        "lokasi": "Kelas XI TKJ 1",
        "ket_kategori": "AC",
        "nama_siswa": "Bunga Lestari",
        "dibuat_pada": "2026-11-12T02:00:00.000Z"
      }
    ]
  }
}
```
