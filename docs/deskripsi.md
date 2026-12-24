# Deskripsi Program

## Kegunaan

Aplikasi ini dipakai siswa untuk melaporkan sarana sekolah yang rusak, misalnya AC
mati atau kursi patah. Petugas menanganinya, dan siswa bisa melihat perkembangannya
sampai selesai. Masalah yang mau diselesaikan ada di
[analisis.md](analisis.md#latar-belakang).

Satu laporan disebut **aspirasi**, mengikuti istilah di soal.

| Role  | Siapa          | Yang bisa dilakukan                                                                                                                                                                          |
| ----- | -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Siswa | Siswa sekolah  | Memilih ruangan di denah, mengirim laporan, melihat progresnya, ikut di laporan siswa lain ("Saya juga"), dan menilai hasil perbaikan. Dengan kartu, bisa juga melapor dari panel di ruangan |
| Admin | Petugas sarana | Melihat dan menyaring laporan, mengubah status, memberi umpan balik, mencetak laporan bulanan, dan mengatur ruangan, kategori, siswa, serta panel                                            |

Daftar lengkapnya ada di [kebutuhan fungsional](analisis.md#kebutuhan-fungsional).

## Permintaan soal dan letaknya

Endpoint adalah alamat di backend yang dipanggil halaman untuk mengambil atau
mengirim data. Semuanya diawali `/api/v1`, dan contoh isinya ada di [api.md](api.md).

| Permintaan soal                          | Halaman                                              | Endpoint                                     |
| ---------------------------------------- | ---------------------------------------------------- | -------------------------------------------- |
| Form aspirasi siswa                      | `/siswa/lapor`, dibuka dari `/siswa/denah`           | `POST /aspirasi`                             |
| Umpan balik yang juga mengubah status    | `/admin/aspirasi/:id`, kartu Tindakan. Juga di denah | `PATCH /aspirasi/:id/status`                 |
| Admin: daftar aspirasi per tanggal       | `/admin/aspirasi`, filter Tanggal                    | `GET /aspirasi?tanggal=2026-12-05`           |
| Admin: daftar aspirasi per bulan         | `/admin/aspirasi`, filter Bulan                      | `GET /aspirasi?bulan=2026-12`                |
| Admin: daftar aspirasi per siswa         | `/admin/aspirasi`, filter Siswa                      | `GET /aspirasi?nis=0051234501`               |
| Admin: daftar aspirasi per kategori      | `/admin/aspirasi`, filter Kategori                   | `GET /aspirasi?id_kategori=1`                |
| Admin: status penyelesaian               | `/admin/aspirasi`, kolom dan filter Status           | `GET /aspirasi?status=Proses`                |
| Admin: umpan balik                       | `/admin/aspirasi/:id`, Umpan balik terakhir          | `GET /aspirasi/:id`                          |
| Admin: histori                           | `/admin/aspirasi/:id`, Perjalanan laporan            | `GET /aspirasi/:id`                          |
| Siswa: status                            | `/siswa/riwayat`                                     | `GET /aspirasi/saya`                         |
| Siswa: histori                           | `/siswa/riwayat` dan `/siswa/aspirasi/:id`           | `GET /aspirasi/saya` dan `GET /aspirasi/:id` |
| Siswa: umpan balik dan progres perbaikan | `/siswa/aspirasi/:id`                                | `GET /aspirasi/:id`                          |

Progres perbaikan berisi perubahan status dan catatan petugas. Catatannya diisi di
`/admin/aspirasi/:id`, lewat `POST /aspirasi/:id/progres`, tanpa mengubah status.

Halaman siswa di aplikasi HP isinya sama dan memanggil endpoint yang sama. Filter di
halaman admin bisa digabung, misalnya kategori AC di bulan Desember.

## Bagian program

```mermaid
flowchart LR
  HP["Aplikasi HP siswa<br>Expo, port 8081"]
  B["Browser siswa atau admin"]
  P["Panel di ruangan<br>untuk sementara panel tiruan"]
  W["Web<br>Next.js, port 3000"]
  A["Backend<br>Bun dan Hono, port 4000"]
  D[("Database<br>PostgreSQL, port 5432")]
  F[/"Folder foto<br>backend/uploads"/]
  M["Server ML<br>Python, port 8000"]

  B -- "membuka halaman" --> W
  W -- "/api/v1" --> A
  HP -- "/api/v1" --> A
  P -- "/api/v1/panel" --> A
  A -- "query SQL" --> D
  A -- "simpan dan baca" --> F
  A -- "foto untuk ditebak" --> M
```

Panah menunjuk ke yang dipanggil. Jawabannya kembali lewat jalan yang sama.

- **Web** hanya mengurus tampilan. Permintaan ke `/api/v1` diteruskan ke backend.
- **Backend** satu-satunya yang menyentuh database, folder foto, dan server ML. Hak
  akses dan isian juga diperiksa di sini, jadi web dan aplikasi HP mengikuti aturan
  yang sama.
- **Server ML** (machine learning, program yang belajar dari contoh) menebak kategori
  dari foto. Kalau mati, siswa memilih kategorinya sendiri.
- **Panel** adalah alat ESP32 dengan pembaca kartu, tombol, dan lampu. Panel tidak login,
  tapi dikenali dari kunci alatnya, dan hanya bisa melapor dan membaca status untuk
  ruangannya sendiri. Alatnya belum ada, jadi untuk sementara ditiru
  `iot/panel-tiruan.ts`. Tanpa panel, semua bagian lain tetap jalan.
- Port 8081 hanya dipakai untuk membuka aplikasi HP lewat Expo Go. Datanya langsung
  dari port 4000.

Tiap bagian backend dibagi tiga file di `backend/src/modules/`:

| File              | Tugas                                                  |
| ----------------- | ------------------------------------------------------ |
| `*.routes.ts`     | Menerima permintaan, memeriksa login dan isian         |
| `*.service.ts`    | Menjalankan aturan, misalnya status tidak boleh mundur |
| `*.repository.ts` | Menjalankan query, yaitu perintah SQL ke database      |

Kalau tidak ada aturan yang perlu dijalankan, `routes` langsung memanggil `repository`.
Contohnya daftar kategori.

## Perjalanan satu laporan

Contoh: siswa mengirim laporan AC di Ruang 4 dari web.

1. **Tombol ditekan.** Fungsi `kirimLaporan` di
   `web/src/features/aspirasi/form-lapor.tsx` mengumpulkan isian dan foto, lalu
   memanggil `kirim` di `web/src/lib/api-browser.ts`.
2. **Diteruskan ke backend.** Browser memanggil `/api/v1/aspirasi` di port 3000.
   Aturan `rewrites` di `web/next.config.ts` meneruskannya ke port 4000.
3. **Diperiksa.** `backend/src/app.ts` menyerahkannya ke
   `backend/src/modules/aspirasi/aspirasi.routes.ts`. `wajibLogin` memastikan yang
   mengirim adalah siswa, lalu kategori, ruangan, dan keterangannya diperiksa. NIS
   diambil dari login, bukan dari form.
4. **Foto disimpan.** `kirimAspirasi` di `aspirasi.service.ts` memanggil `simpanFoto`
   di `foto.ts`. Jenis file dikenali dari isinya, dan namanya diganti nama acak.
5. **Data disimpan.** `simpanAspirasi` di `aspirasi.repository.ts` mengisi tabel
   `input_aspirasi`, `aspirasi`, dan `histori_aspirasi` dalam satu transaksi. Artinya
   ketiganya tersimpan semua, atau tidak sama sekali.
6. **Dijawab.** Backend membalas `id_aspirasi`, lalu web membuka
   `/siswa/aspirasi/:id`.
7. **Tampil di siswa.** Halaman itu, `web/src/app/siswa/aspirasi/[id]/page.tsx`,
   memanggil `ambil` di `web/src/lib/api-server.ts`. Backend menjawabnya lewat
   `ambilDetail` di `modules/histori/histori.service.ts`, dan `susunLangkah` di
   `web/src/features/aspirasi/langkah.ts` mengubah historinya jadi garis waktu.
8. **Tampil di admin.** `PantauPerubahan` di
   `web/src/features/admin/pantau-perubahan.tsx` memeriksa perubahan tiap 10 detik.
   Karena ada laporan baru, halaman admin mengambil data terbaru.

Dari aplikasi HP, langkah 1 terjadi di `mobile/src/app/lapor.tsx`. Langkah 2 tidak ada,
karena `panggil` di `mobile/src/lib/api.ts` langsung memanggil port 4000. Sesudahnya
sama persis.

Dari panel, langkah 1 sampai 4 diganti `wajibAlat` dan `laporDariPanel`. Siswanya dikenali
dari kartu, dan ruangannya dari kunci alat. Sesudahnya sama, kecuali di langkah 6: panelnya
hanya dibalas hasil dan jumlah siswanya.

Kalau ada langkah yang gagal, lihat [flowchart kirim aspirasi](flowchart.md#kirim-aspirasi).

## Tools yang dipakai

Versi di bawah ini yang terpasang saat aplikasi diuji.

| Tool         | Versi             | Dipakai untuk               | Alasan memilih                                                                                                 |
| ------------ | ----------------- | --------------------------- | -------------------------------------------------------------------------------------------------------------- |
| TypeScript   | 5.9, 6.0, dan 7.1 | Bahasa backend, web, dan HP | Salah tipe data ketahuan sebelum program dijalankan                                                            |
| Bun          | 1.3.13            | Menjalankan backend         | Satu program untuk memasang library, menjalankan TypeScript, test, dan mengacak password                       |
| Hono         | 5.0.5             | Alamat API di backend       | Kecil, dan tiap endpoint cukup satu fungsi                                                                     |
| PostgreSQL   | 18.4              | Database                    | Punya ENUM, transaksi, dan foreign key (kolom yang harus menunjuk data yang ada), jadi data yang salah ditolak |
| postgres-js  | 4.3.0             | Menjalankan SQL dari kode   | Query ditulis sebagai SQL biasa, dan nilai dari pengguna selalu dikirim terpisah dari perintahnya              |
| Next.js      | 16.5.3            | Web                         | Data diambil di server, jadi halaman yang sampai ke browser sudah berisi                                       |
| React        | 19.3              | Tampilan web dan HP         | Cara menulis komponen di web dan aplikasi HP sama                                                              |
| Tailwind CSS | 4.3 dan 3.4       | Gaya tampilan               | Warna dan ukuran diatur di satu tempat                                                                         |
| Expo         | 58.1.5            | Aplikasi HP                 | Aplikasi bisa dicoba di HP lewat Expo Go tanpa Android Studio                                                  |
| NativeWind   | 4.2.7             | Gaya tampilan aplikasi HP   | Nama kelas Tailwind bisa dipakai juga di HP. Versi ini membutuhkan Tailwind 3                                  |
| Python       | 3.12              | Server ML                   | Library untuk melatih model tersedia di Python                                                                 |
| FastAPI      | 0.162.0           | Alamat API server ML        | Cukup untuk server yang isinya satu tebakan                                                                    |
| ONNX Runtime | 1.31.1            | Menjalankan model           | Server tidak perlu memasang TensorFlow, yang hanya dipakai saat melatih                                        |
| uv           | 0.13.7            | Memasang Python             | Python 3.12 diunduh otomatis, dan library-nya terpasang di `ml/.venv` saja                                     |
| Biome        | 2.6.12            | Memeriksa gaya kode         | Satu aturan untuk backend, web, dan aplikasi HP                                                                |
| Git          | 2.53              | Riwayat perubahan           | Tiap perubahan punya catatan dan bisa dibandingkan                                                             |

Cara memasangnya ada di [README.md](../README.md#menjalankan-dari-nol).

## Struktur data di kode

### Tipe data

Satu laporan punya bermacam tipe data. Kolom di database dan tipe di kode
berpasangan, contohnya di tipe `Aspirasi` pada
`backend/src/modules/aspirasi/aspirasi.repository.ts`:

| Isian                | Di database       | Di kode                               | Contoh                 |
| -------------------- | ----------------- | ------------------------------------- | ---------------------- |
| `id_aspirasi`        | `INT`             | `number`                              | `12`                   |
| `nis`                | `VARCHAR(10)`     | `string`                              | `"0051234501"`         |
| `ada_foto`           | dihitung di query | `boolean`                             | `false`                |
| `dibuat_pada`        | `TIMESTAMPTZ`     | `Date`                                | 5 Desember 2026, 08.00 |
| `status`             | ENUM              | `"Menunggu" \| "Proses" \| "Selesai"` | `"Proses"`             |
| `dinilai_beres_pada` | boleh kosong      | `Date \| null`                        | `null`                 |

NIS bertipe teks, karena nol di depannya hilang kalau disimpan sebagai angka.

### ENUM

ENUM adalah tipe yang isinya hanya boleh salah satu dari daftar. Dibuat di
`backend/src/db/migrations/001_init.sql`:

```sql
CREATE TYPE status_aspirasi AS ENUM ('Menunggu', 'Proses', 'Selesai');
```

Status lain ditolak database, walaupun kodenya salah.

### Array

Array adalah daftar yang berurutan. Urutan statusnya disimpan di
`aspirasi.repository.ts`:

```ts
export const DAFTAR_STATUS = ["Menunggu", "Proses", "Selesai"] as const;
```

### Percabangan

Percabangan memilih langkah berdasarkan keadaan. Di `ubahStatus`, file
`backend/src/modules/umpan-balik/umpan-balik.service.ts`, posisi di array tadi dipakai
untuk memastikan status selalu maju:

```ts
if (DAFTAR_STATUS.indexOf(statusBaru) <= DAFTAR_STATUS.indexOf(statusLama)) {
  throw bentrok(`Status sekarang ${statusLama}, tidak bisa diubah ke ${statusBaru}`);
}
```

### Object

Object menyimpan pasangan nama dan nilai. Di
`backend/src/modules/tebakan/tebakan.service.ts`, object dipakai sebagai kamus dari
nama kelas di model ke nama kategori di database. Tombol di panel memakai kamus yang
sama:

```ts
export const NAMA_KATEGORI: Record<string, string> = {
  ac: "AC",
  lampu: "Lampu",
  meja_kursi: "Meja/Kursi",
  proyektor: "Proyektor",
};
```

### Perulangan

Perulangan menjalankan langkah yang sama untuk tiap isi daftar. `bacaFilter` di
`web/src/features/aspirasi/filter.ts` mengambil filter yang terisi dari alamat
halaman:

```ts
for (const nama of NAMA_FILTER) {
  const nilai = params[nama];
  const teks = Array.isArray(nilai) ? nilai[0] : nilai;
  if (teks) filter[nama] = teks;
}
```

Untuk mengubah satu daftar jadi daftar lain, dipakai `map` dan `filter`. Contohnya di
`tambahKelas`, file `backend/src/modules/ruangan/ruangan.service.ts`. Dari nomor awal
28 dan nomor akhir 30, hasilnya "Ruang 28", "Ruang 29", dan "Ruang 30".

Susunan tabel di database ada di [erd.md](erd.md), dan penjelasan tiap fungsi ada di
[fungsi.md](fungsi.md).
