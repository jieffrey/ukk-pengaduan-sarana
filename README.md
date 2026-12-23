# Aplikasi Pengaduan Sarana Sekolah

Aplikasi untuk melaporkan kerusakan atau masalah sarana sekolah dan memantau
penanganannya. Dibuat untuk Uji Kompetensi Keahlian (UKK) Rekayasa Perangkat
Lunak, Paket 3.

Dokumen analisis dan desain ada di folder `docs/`.

## Struktur

| Folder     | Isi                                                        |
| ---------- | ---------------------------------------------------------- |
| `backend/` | REST API: Bun, Hono, TypeScript, raw SQL lewat postgres-js |
| `web/`     | Aplikasi web: Next.js, TypeScript, Tailwind CSS            |
| `ml/`      | Machine learning (fase berikutnya)                         |
| `iot/`     | Perangkat IoT (fase berikutnya)                            |
| `docs/`    | Dokumentasi project                                        |
| `scripts/` | Script bantu untuk pengembangan                            |

## Menjalankan dari nol

### 1. Pasang yang dibutuhkan

| Alat                                              | Versi                              |
| ------------------------------------------------- | ---------------------------------- |
| [Git](https://git-scm.com)                        | bebas                              |
| [Bun](https://bun.sh)                             | dites di 1.3.13                    |
| [Node.js](https://nodejs.org)                     | minimal 20.9, dites di 22.14       |
| [PostgreSQL](https://www.postgresql.org/download) | dites di 18.4, service harus jalan |

### 2. Ambil kode dan pasang dependency

```
git clone https://github.com/jieffrey/ukk-pengaduan-sarana.git
cd ukk-pengaduan-sarana

cd backend
bun install
cd ../web
bun install
cd ..
```

Langkah ini butuh internet. Setelah itu aplikasi bisa di-build dan dijalankan
tanpa internet.

### 3. Buat database

```
psql -h localhost -U postgres -c "CREATE DATABASE pengaduan_sarana;"
```

Kalau `psql` tidak dikenali, buat database `pengaduan_sarana` lewat pgAdmin.

### 4. Buat file .env

```
cp backend/.env.example backend/.env
cp web/.env.example web/.env
```

Buka `backend/.env`, ganti `ganti_password` dengan password PostgreSQL, dan isi
`JWT_SECRET` dengan teks acak.
Isi `web/.env` sudah cocok kalau backend memakai port 4000.

File `.env` tidak ikut ter-commit.

Setelah itu buat tabel dan isi data demo:

```
cd backend
bun run migrate
bun run seed
cd ..
```

Dua perintah ini aman dijalankan berulang. Migrasi yang sudah jalan dilewati,
dan data yang sudah ada tidak ditimpa.

Akun demo:

| Role  | Login                            | Password   |
| ----- | -------------------------------- | ---------- |
| Admin | `admin`                          | `admin123` |
| Siswa | `0051234501` sampai `0051234505` | `siswa123` |

### 5. Jalankan

Butuh dua terminal, dua-duanya dimulai dari folder utama project.

Terminal 1, backend di port 4000:

```
cd backend
bun run dev
```

Terminal 2, web di port 3000:

```
cd web
bun run dev
```

Buka <http://localhost:3000> dan masuk dengan akun demo admin. Kalau berhasil,
kartu "Status sistem" di dashboard menampilkan Backend "Aktif" dan Database
"Terhubung".

### Mode produksi

Untuk demo, pakai hasil build supaya halaman lebih cepat dibuka. Backend cukup
`bun run start`. Untuk web:

```
cd web
bun run build
bun run start
```

`BACKEND_URL` dikunci saat build. Kalau nilainya diganti, jalankan
`bun run build` lagi.

### Kalau bermasalah

| Gejala                                 | Penyebab dan solusi                                                                                               |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| "Data tidak bisa dimuat"               | Backend atau database mati. Cek dengan dua baris di bawah ini                                                     |
| Status Backend "Mati"                  | Backend belum jalan, atau `BACKEND_URL` di `web/.env` salah                                                       |
| `relation ... does not exist`          | Tabel belum dibuat, jalankan `bun run migrate` di `backend/`                                                      |
| Status Database "Terputus"             | PostgreSQL belum jalan, database belum dibuat, atau `DATABASE_URL` salah. Detail errornya ada di terminal backend |
| `Environment variable ... belum diisi` | File `.env` belum dibuat (langkah 4)                                                                              |
| `EADDRINUSE`                           | Port 3000 atau 4000 sedang dipakai program lain                                                                   |

## Test

Test backend memakai database terpisah. Buat sekali saja:

```
psql -h localhost -U postgres -c "CREATE DATABASE pengaduan_sarana_test;"
```

Pastikan `TEST_DATABASE_URL` di `backend/.env` sudah benar, lalu:

```
cd backend
bun test
```

Isi database test dihapus tiap kali test jalan. Test menolak jalan kalau nama
databasenya tidak berakhiran `_test`.

## Lint dan format

Backend dan web memakai [Biome](https://biomejs.dev) dengan aturan yang sama di
`biome.json`. Jalankan dari folder `backend/` atau `web/`:

| Perintah            | Fungsi                                           |
| ------------------- | ------------------------------------------------ |
| `bun run lint`      | Cek lint, format, dan urutan import              |
| `bun run format`    | Rapikan format dan perbaiki yang aman diperbaiki |
| `bun run typecheck` | Cek tipe TypeScript                              |

## Pull request

`scripts/pr.sh` dipakai untuk membuka, melihat, dan merge PR dari terminal.
Butuh [GitHub CLI](https://cli.github.com) yang sudah login (`gh auth login`).
Di Windows, jalankan lewat Git Bash.

| Perintah                                     | Fungsi                                                       |
| -------------------------------------------- | ------------------------------------------------------------ |
| `bash scripts/pr.sh buka`                    | Push branch aktif dan buka PR ke `main`                      |
| `bash scripts/pr.sh buka "Judul" .pr/isi.md` | Sama, dengan judul dan isi dari file                         |
| `bash scripts/pr.sh lihat [nomor]`           | Lihat ringkasan, commit, dan file yang berubah               |
| `bash scripts/pr.sh merge [nomor]`           | Merge ke `main` setelah konfirmasi, lalu update `main` lokal |

Tanpa nomor, yang dipakai adalah PR dari branch aktif. `buka` dan `merge`
menolak jalan kalau masih ada perubahan yang belum di-commit. Draf isi PR
disimpan di `.pr/`, folder ini tidak ikut ter-commit.
