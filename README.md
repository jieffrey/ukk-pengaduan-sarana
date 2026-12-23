# Aplikasi Pengaduan Sarana Sekolah

Aplikasi untuk melaporkan kerusakan atau masalah sarana sekolah dan memantau
penanganannya. Dibuat untuk Uji Kompetensi Keahlian (UKK) Rekayasa Perangkat
Lunak, Paket 3.

## Struktur

| Folder     | Isi                                                         |
| ---------- | ----------------------------------------------------------- |
| `backend/` | REST API: Bun, Hono, TypeScript, raw SQL lewat postgres-js  |
| `web/`     | Aplikasi web: Next.js, TypeScript, Tailwind CSS             |
| `ml/`      | Machine learning (fase berikutnya)                          |
| `iot/`     | Perangkat IoT (fase berikutnya)                             |
| `docs/`    | Dokumentasi project                                         |

Database memakai PostgreSQL lokal. Setelah dependency terpasang, semua bagian
berjalan di localhost tanpa internet.

## Status

Masih tahap setup, belum ada fitur.
