# Dokumentasi

| Dokumen                      | Isi                                                                   |
| ---------------------------- | --------------------------------------------------------------------- |
| [deskripsi.md](deskripsi.md) | Kegunaan program, permintaan soal dan letaknya, bagian program, tools |
| [analisis.md](analisis.md)   | Kebutuhan tiap role, aturan bisnis, metode pengembangan               |
| [erd.md](erd.md)             | ERD, penjelasan tabel, perbedaan dari gambar soal                     |
| [flowchart.md](flowchart.md) | Alur login, lapor, pengingat, tebakan, umpan balik, penilaian, panel  |
| [fungsi.md](fungsi.md)       | Input, proses, dan output tiap fungsi                                 |
| [api.md](api.md)             | Endpoint, role, contoh request dan response                           |
| [wireframe.md](wireframe.md) | Aturan tampilan dan susunan tiap halaman                              |
| [desain/](desain/)           | Gambar desain 8 layar                                                 |
| [postman/](postman/)         | Postman collection semua endpoint                                     |
| [pengujian.md](pengujian.md) | Kasus uji, langkah, dan hasilnya                                      |
| [debugging.md](debugging.md) | Bug yang terjadi, sebab, dan solusinya                                |
| [performa.md](performa.md)   | Kecepatan query dengan index dan tanpa index                          |
| [evaluasi.md](evaluasi.md)   | Laporan evaluasi: hasil, kelemahan, kesulitan, dan rencana            |
| [database.sql](database.sql) | Skema dan data demo                                                   |

Cara memasang panel di ruangan dan menjalankan panel tiruan ada di
[iot/README.md](../iot/README.md).

## Memakai Postman collection

1. Jalankan backend dan isi data demo (`bun run seed`).
2. Di Postman, pilih Import, lalu pilih
   `postman/pengaduan-sarana.postman_collection.json`.
3. Jalankan request dari atas ke bawah. Cookie login dan id yang dibutuhkan
   request berikutnya disimpan otomatis.

Folder "Siswa mengirim aspirasi" dan "Panel di ruangan" masing-masing menambah satu
aspirasi ke database setiap kali dijalankan. Kategori, siswa, ruangan, dan panel yang
dibuat dihapus lagi.

Folder "Panel di ruangan" memakai kartu demo milik Adi dan Bunga. Kunci alatnya disimpan
di variabel saat panelnya dibuat, jadi tidak ada di file ini.

## Memulihkan database.sql

Pulihkan ke database yang masih kosong:

```
psql -h localhost -U postgres -c "CREATE DATABASE pengaduan_sarana_pulih;"
psql -h localhost -U postgres -d pengaduan_sarana_pulih -f docs/database.sql
```

Di pgAdmin, buat databasenya, buka Query Tool, lalu buka dan jalankan file itu.
Supaya aplikasi memakainya, ganti nama database di `DATABASE_URL` pada
`backend/.env`.

Tanggal aspirasi di file ini tetap, yaitu November dan Desember 2026. Di bulan
lain, dashboard menampilkan angka 0. Untuk data dengan tanggal bulan ini, pakai
`bun run migrate` dan `bun run seed`.

### Export ulang

Jalankan dari folder utama project di Git Bash:

```
pg_dump -h localhost -U postgres --no-owner --no-privileges --column-inserts --encoding=UTF8 pengaduan_sarana > docs/database.sql
sed -i -E '/^SET transaction_timeout/d; /^\\(un)?restrict /d' docs/database.sql
```

Laporan yang dibuat sendiri ikut terekspor, tapi fotonya tidak. File di repository
ini diekspor dari database baru yang hanya berisi data demo.

Baris kedua wajib dijalankan setiap kali export ulang. `pg_dump` versi 17 ke atas
menulis `SET transaction_timeout`, yang ditolak PostgreSQL 16 ke bawah. Baris
`\restrict` dan `\unrestrict` hanya dikenal `psql` versi baru, jadi gagal di
pgAdmin.
