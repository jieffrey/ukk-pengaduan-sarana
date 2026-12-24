# Performa query

Dokumen ini mencatat lama query (perintah SQL) yang paling sering dipakai, dengan
index dan tanpa index. Index adalah daftar bantu yang sudah terurut, seperti daftar
isi buku, supaya database tidak perlu membaca seluruh tabel. Daftar index-nya ada di
[erd.md](erd.md#index).

## Cara menjalankan

Butuh database `pengaduan_sarana_test`, sama seperti [test backend](../README.md#test).

```
cd backend
bun run ukur
```

Lamanya sekitar 10 detik. Isi database test dihapus dulu, sama seperti saat `bun test`.
Script menolak jalan kalau nama databasenya tidak berakhiran `_test`.

## Cara mengukur

Script-nya ada di `backend/tests/ukur-query.ts`.

1. Database test diisi 5.000 laporan dari 500 siswa selama setahun, di 48 ruangan.
   Laporan yang lebih dari 14 hari sudah Selesai, jadi yang masih aktif sekitar 170.
2. Tiap query dijalankan 100 kali dengan index dan 100 kali tanpa index, bergantian
   dalam 5 putaran.
3. Yang dicatat adalah nilai tengahnya, dari fungsi dipanggil sampai datanya diterima
   backend.

Yang diukur adalah fungsi yang dipakai aplikasi, misalnya `cariAspirasi`, bukan
salinan query-nya. "Tanpa index" berarti ketujuh index buatan sendiri dilepas. Primary
key dan `UNIQUE` tetap ada, karena bagian dari aturan tabel.

## Laptop yang dipakai

| Bagian         | Isi                                         |
| -------------- | ------------------------------------------- |
| Prosesor       | Intel Core i5-11400H, 6 core                |
| RAM            | 24 GB                                       |
| Penyimpanan    | SSD NVMe 512 GB                             |
| Sistem operasi | Windows 11 Home                             |
| Database       | PostgreSQL 18.4, di laptop yang sama        |
| Tanggal ukur   | 24 Desember 2026, listrik laptop tersambung |

## Hasil

Semua angka dalam milidetik (ms). 1.000 ms sama dengan 1 detik.

| Query                                              | Dengan index | Tanpa index | Artinya              |
| -------------------------------------------------- | ------------ | ----------- | -------------------- |
| Daftar aspirasi, tanpa filter                      | 1,75         | 6,93        | 4 kali lebih cepat   |
| Daftar aspirasi, satu tanggal                      | 0,38         | 1,12        | 2,9 kali lebih cepat |
| Daftar aspirasi, satu bulan                        | 0,57         | 1,44        | 2,5 kali lebih cepat |
| Daftar aspirasi, satu kategori                     | 1,44         | 2,86        | 2 kali lebih cepat   |
| Daftar aspirasi, satu ruangan                      | 1,45         | 1,86        | 1,3 kali lebih cepat |
| Daftar aspirasi, status Menunggu                   | 2,07         | 1,99        | Tidak lebih cepat    |
| Daftar aspirasi, kategori dan bulan                | 0,36         | 0,85        | 2,4 kali lebih cepat |
| Laporan milik satu siswa, sama dengan filter siswa | 0,33         | 0,72        | 2,2 kali lebih cepat |
| Histori satu laporan                               | 0,19         | 0,93        | 4,9 kali lebih cepat |
| Kabar satu siswa                                   | 1,96         | 3,41        | 1,7 kali lebih cepat |
| Denah                                              | 1,35         | 1,42        | Hampir sama          |
| Dashboard 6 bulan, delapan query sekaligus         | 9,58         | 9,72        | Hampir sama          |

Angkanya berubah sedikit tiap kali diukur, jadi selisih di bawah 10% dianggap sama.

## Artinya

Tidak ada query yang lambat. Yang paling lama adalah dashboard, dan itu pun di bawah
10 ms.

Tiga query tidak terbantu index. Alasannya dilihat dari rencana query, yaitu catatan
PostgreSQL tentang cara dia membaca tabel:

- **Status Menunggu.** `idx_aspirasi_status` dipakai untuk menemukan laporannya, tapi
  tanggal dan keterangannya ada di `input_aspirasi`. PostgreSQL memilih membaca semua
  baris tabel itu, jadi waktunya tidak berkurang. Di tiap pengukuran malah sedikit
  lebih lama.
- **Denah.** Keadaan semua ruangan dihitung sekaligus, jadi PostgreSQL memilih membaca
  kedua tabel aspirasi sampai habis.
- **Dashboard.** Sebagian besar isinya menghitung laporan selama 6 bulan. Kalau
  hampir separuh tabel memang dibutuhkan, membacanya langsung lebih murah daripada
  lewat index.

Jadi pada 5.000 laporan, `idx_aspirasi_status` belum terasa gunanya. Index itu
dibiarkan, karena bedanya hanya sekitar 0,1 ms.

Daftar tanpa filter paling banyak menghemat waktu, karena sepuluh laporan terbaru
langsung diambil dari `idx_input_tanggal`. Tanpa index, 5.000 laporan diurutkan dulu
tiap kali halaman dibuka.

## Yang tidak diukur

- Waktu di jaringan dan waktu menampilkan halaman.
- Banyak pengguna sekaligus. Query dijalankan bergantian oleh satu pengguna.
- Lama menyimpan laporan, yang sedikit bertambah karena index ikut diperbarui.
