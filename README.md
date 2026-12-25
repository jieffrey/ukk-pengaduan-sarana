# Aplikasi Pengaduan Sarana Sekolah

Aplikasi untuk melaporkan kerusakan atau masalah sarana sekolah dan memantau
penanganannya. Dibuat untuk Uji Kompetensi Keahlian (UKK) Rekayasa Perangkat
Lunak, Paket 3.

| Pengguna | Aplikasi                                                                 |
| -------- | ------------------------------------------------------------------------ |
| Admin    | Web: dasbor, denah sekolah, laporan, ruangan, kategori, siswa, dan panel |
| Siswa    | Aplikasi HP. Web dengan fitur yang sama ada sebagai cadangan             |

Dokumen analisis dan desain ada di folder `docs/`.

## Struktur

| Folder     | Isi                                                                  |
| ---------- | -------------------------------------------------------------------- |
| `backend/` | REST API: Bun, Hono, TypeScript, raw SQL lewat postgres-js           |
| `web/`     | Aplikasi web: Next.js, TypeScript, Tailwind CSS                      |
| `mobile/`  | Aplikasi HP siswa: Expo, TypeScript, NativeWind                      |
| `ml/`      | Server yang menebak kategori dari foto: Python, FastAPI              |
| `iot/`     | Panel lapor di ruangan: panel tiruan di terminal, dan simulasi ESP32 |
| `docs/`    | Dokumentasi project                                                  |
| `scripts/` | Script bantu untuk pengembangan                                      |

## Menjalankan dari nol

### 1. Pasang yang dibutuhkan

| Alat                                              | Versi                               |
| ------------------------------------------------- | ----------------------------------- |
| [Git](https://git-scm.com)                        | bebas                               |
| [Bun](https://bun.sh)                             | dites di 1.3.13                     |
| [Node.js](https://nodejs.org)                     | minimal 20.9, dites di 22.14        |
| [PostgreSQL](https://www.postgresql.org/download) | dites di 18.4, service harus jalan  |
| [uv](https://docs.astral.sh/uv/)                  | dites di 0.13.7, untuk tebakan foto |

### 2. Ambil kode dan pasang dependency

```
git clone https://github.com/jieffrey/ukk-pengaduan-sarana.git
cd ukk-pengaduan-sarana

cd backend
bun install
cd ../web
bun install
cd ../mobile
bun install
cd ../ml
uv venv --python 3.12
uv pip install -r requirements.txt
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
`JWT_SECRET` dengan teks acak minimal 32 karakter.
Isi `web/.env` sudah cocok kalau backend memakai port 4000. Aplikasi HP tidak
butuh `.env`.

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

Butuh tiga terminal, semuanya dimulai dari folder utama project.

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

Terminal 3, server yang menebak kategori dari foto, di port 8000:

```
cd ml
.venv/Scripts/python api.py
```

Server ini boleh tidak dijalankan. Tanpa server ini, siswa memilih kategorinya
sendiri. Cara melatih modelnya ada di [ml/README.md](ml/README.md).

Panel lapor di ruangan juga boleh tidak ada. Cara mencobanya tanpa alat ada di
[iot/README.md](iot/README.md).

Buka <http://localhost:3000>. Yang tampil adalah halaman depan untuk pengunjung.
Tekan **Masuk**, lalu pakai akun demo admin. Kalau berhasil, Dasbor menampilkan
jumlah laporan dan grafiknya. Setelah login, alamat yang sama langsung membuka
Dasbor.

### Mode produksi

Untuk demo, pakai hasil build supaya halaman lebih cepat dibuka. Backend cukup
`bun run start`, dan server tebakan dijalankan dengan perintah yang sama. Untuk web:

```
cd web
bun run build
bun run start
```

`BACKEND_URL` dikunci saat build. Kalau nilainya diganti, jalankan
`bun run build` lagi.

## Menjalankan aplikasi HP

Aplikasinya dibuka lewat Expo Go, dan mengambil data dari backend di laptop. HP
dan laptop harus berada di jaringan yang sama. Internet tidak dibutuhkan.

### Persiapan, sekali saja

1. Pasang **Expo Go** di HP selagi ada internet. Versinya harus mendukung SDK 58.
2. Izinkan HP masuk ke port 4000 (backend) dan 8081 (Expo). Buka PowerShell
   sebagai administrator, lalu jalankan:

   ```
   New-NetFirewallRule -DisplayName "Pengaduan Sarana" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 4000,8081 -RemoteAddress LocalSubnet
   ```

   Izin ini hanya berlaku untuk perangkat di jaringan yang sama. Untuk
   menghapusnya, jalankan `Remove-NetFirewallRule -DisplayName "Pengaduan Sarana"`.

### Tanpa internet, lewat hotspot HP

1. Nyalakan hotspot di HP. Data seluler boleh mati.
2. Sambungkan Wi-Fi laptop ke hotspot itu.
3. Jalankan backend dengan `bun run start` di folder `backend/`, dan server tebakan
   dengan `.venv/Scripts/python api.py` di folder `ml/`.
4. Di terminal lain, jalankan Expo:

   ```
   cd mobile
   npx expo start --offline
   ```

5. Pindai kode QR di terminal dengan Expo Go. Saat pertama dibuka ada pengenalan
   tiga langkah. Setelah itu, masuk dengan akun demo siswa.

Pengenalan hanya tampil sekali. Untuk membukanya lagi saat presentasi, tekan
**Lihat pengenalan** di Akun.

Sambungkan ke hotspot sebelum menjalankan Expo, karena alamat di kode QR
ditentukan saat Expo mulai. Aplikasi HP memanggil backend di alamat yang sama,
dengan port 4000. Peringatan `Unable to resolve manifest assets` di terminal bisa
diabaikan.

Untuk presentasi, tambahkan `--no-dev --minify` supaya aplikasinya lebih ringan.

### Di browser, tanpa HP

```
cd mobile
npx expo start --web --offline
```

Alamatnya <http://localhost:8081>. Ini hanya untuk mencoba. Login di HP disimpan di
penyimpanan aman milik sistem, sedangkan di browser disimpan di localStorage.
Pengenalan bisa digeser dengan mouse.

## Kalau bermasalah

| Gejala                                 | Penyebab dan solusi                                                                                               |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| "Data tidak bisa dimuat"               | Backend atau database mati. Di halaman admin, kartu "Status sistem" menunjukkan yang mana                         |
| Status Backend "Mati"                  | Backend belum jalan, atau `BACKEND_URL` di `web/.env` salah                                                       |
| `relation ... does not exist`          | Tabel belum dibuat, jalankan `bun run migrate` di `backend/`                                                      |
| Status Database "Terputus"             | PostgreSQL belum jalan, database belum dibuat, atau `DATABASE_URL` salah. Detail errornya ada di terminal backend |
| `Environment variable ... belum diisi` | File `.env` belum dibuat (langkah 4)                                                                              |
| `EADDRINUSE`                           | Port 3000, 4000, atau 8081 sedang dipakai program lain                                                            |
| `[Errno 10048]` di folder `ml/`        | Port 8000 sudah dipakai, biasanya oleh server tebakan yang belum ditutup                                          |
| Kategori tidak pernah terpilih sendiri | Server tebakan belum jalan. Buka <http://127.0.0.1:8000/health> di laptop. Kalau jalan, modelnya memang ragu      |

Untuk aplikasi HP:

| Gejala                                      | Penyebab dan solusi                                                                                                                                                                 |
| ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Expo Go tidak bisa membuka kode QR          | Alamat di bawah kode QR harus alamat laptop di hotspot. Bandingkan dengan `ipconfig`, bagian Wi-Fi                                                                                  |
| Alamat di kode QR salah                     | Laptop punya jaringan lain, misalnya kabel atau VirtualBox. Tentukan sendiri alamatnya di PowerShell sebelum menjalankan Expo: `$env:REACT_NATIVE_PACKAGER_HOSTNAME="192.168.1.10"` |
| "Server di http://... tidak bisa dihubungi" | Backend belum jalan, atau port 4000 belum diizinkan. Buka `http://<alamat laptop>:4000/api/v1/health` di browser HP untuk memastikan                                                |
| Backend ada di laptop lain                  | Salin `mobile/.env.example` jadi `mobile/.env`, isi `EXPO_PUBLIC_API_URL`, lalu jalankan Expo lagi                                                                                  |
| Aplikasi HP tetap tidak jalan               | Pakai web siswa. Fitur dan akunnya sama                                                                                                                                             |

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

Test server tebakan tidak memakai database:

```
cd ml
.venv/Scripts/python -m pytest
```

## Lint dan format

Backend, web, dan aplikasi HP memakai [Biome](https://biomejs.dev) dengan aturan
yang sama di `biome.json`. Jalankan dari folder `backend/`, `web/`, atau `mobile/`:

| Perintah            | Fungsi                                           |
| ------------------- | ------------------------------------------------ |
| `bun run lint`      | Cek lint, format, dan urutan import              |
| `bun run format`    | Rapikan format dan perbaiki yang aman diperbaiki |
| `bun run typecheck` | Cek tipe TypeScript                              |

`iot/panel-tiruan.ts` diperiksa dari folder `backend/` dengan
`bunx biome check ../iot/panel-tiruan.ts`.

## Paket untuk penguji

```
bash scripts/paket.sh
```

Script ini mengumpulkan kode, database, dan dokumen dari `main` ke
`paket/pengaduan-sarana.zip`. Yang masuk hanya file yang sudah di-commit, dan script
berhenti kalau masih ada perubahan yang belum di-commit. Cara menjalankannya untuk
penguji ada di `BACA-DULU.txt` di dalam zip. Di Windows, jalankan lewat Git Bash.

Dokumen versi Word ditaruh di `paket/word/`, dengan nama `Dokumentasi.docx` dan
`Laporan Evaluasi.docx`. Kalau ada, keduanya ikut masuk ke zip. Folder itu tidak
ikut ter-commit, karena dokumennya berisi NIS.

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
