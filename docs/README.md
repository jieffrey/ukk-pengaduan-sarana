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

## Memakai Postman collection

1. Jalankan backend dan isi data demo (`bun run seed`).
2. Di Postman, pilih Import, lalu pilih
   `postman/pengaduan-sarana.postman_collection.json`.
3. Jalankan request dari atas ke bawah. Cookie login disimpan otomatis.

Folder "Siswa mengirim aspirasi" menambah satu aspirasi ke database setiap kali
dijalankan.
