# Dokumentasi

| Dokumen                      | Isi                                                     |
| ---------------------------- | ------------------------------------------------------- |
| [analisis.md](analisis.md)   | Kebutuhan tiap role, aturan bisnis, metode pengembangan |
| [erd.md](erd.md)             | ERD, penjelasan tabel, perbedaan dari gambar soal       |
| [flowchart.md](flowchart.md) | Alur login, kirim aspirasi, dan umpan balik             |
| [api.md](api.md)             | Endpoint, role, contoh request dan response             |
| [wireframe.md](wireframe.md) | Susunan tiap halaman                                    |
| [postman/](postman/)         | Postman collection semua endpoint                       |
| [pengujian.md](pengujian.md) | Kasus uji, langkah, dan hasilnya                        |
| [debugging.md](debugging.md) | Bug yang terjadi, sebab, dan solusinya                  |
| [database.sql](database.sql) | Skema dan data demo                                     |

## Memakai Postman collection

1. Jalankan backend dan isi data demo (`bun run seed`).
2. Di Postman, pilih Import, lalu pilih
   `postman/pengaduan-sarana.postman_collection.json`.
3. Jalankan request dari atas ke bawah. Cookie login disimpan otomatis.

Folder "Siswa mengirim aspirasi" menambah satu aspirasi ke database setiap kali
dijalankan.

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
