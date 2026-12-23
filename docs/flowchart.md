# Flowchart

## Login

```mermaid
flowchart TD
  A([Mulai]) --> B[/Pilih role, isi NIS atau username dan password/]
  B --> C{Input lengkap?}
  C -- Tidak --> D[/Tampilkan pesan input salah/] --> B
  C -- Ya --> E[(Cari akun di tabel siswa atau admin)]
  E --> F{Akun ada dan password cocok?}
  F -- Tidak --> G[/Tampilkan pesan login gagal yang sama/] --> B
  F -- Ya --> H[Buat JWT berisi id dan role, simpan di cookie httpOnly]
  H --> I{Role?}
  I -- Siswa --> J[/Tampilkan daftar aspirasi siswa/]
  I -- Admin --> K[/Tampilkan dashboard admin/]
  J --> L([Selesai])
  K --> L
```

## Kirim aspirasi

```mermaid
flowchart TD
  A([Mulai]) --> B[/Siswa mengisi kategori, lokasi, keterangan, dan foto/]
  B --> C{Sudah login sebagai siswa?}
  C -- Tidak --> D[/Arahkan ke halaman login/] --> Z([Selesai])
  C -- Ya --> E{Teks valid?}
  E -- Tidak --> F[/Tampilkan pesan dan cara memperbaikinya/] --> B
  E -- Ya --> G{Ada foto?}
  G -- Ya --> H{Isi file JPG, PNG, atau WebP dan maksimal 8 MB?}
  H -- Tidak --> F
  H -- Ya --> I[Simpan foto dengan nama acak]
  G -- Tidak --> J
  I --> J[Mulai transaksi]
  J --> K[(Simpan input_aspirasi)]
  K --> L[(Simpan aspirasi berstatus Menunggu)]
  L --> M[(Simpan histori_aspirasi berstatus Menunggu)]
  M --> N{Semua berhasil?}
  N -- Tidak --> O[Batalkan transaksi dan hapus foto] --> F
  N -- Ya --> P[Simpan transaksi]
  P --> Q[/Tampilkan detail aspirasi/] --> Z
```

## Umpan balik

```mermaid
flowchart TD
  A([Mulai]) --> B[/Admin membuka detail aspirasi/]
  B --> C{Status sudah Selesai?}
  C -- Ya --> D[/Tampilkan data saja, tanpa form/] --> Z([Selesai])
  C -- Tidak --> E{Aksi admin?}
  E -- Tambah catatan --> F[/Isi catatan progres/]
  E -- Ubah status --> G[/Pilih status baru, isi umpan balik/]
  F --> H{Catatan terisi?}
  G --> I{Status baru Selesai tapi umpan balik kosong?}
  H -- Tidak --> J[/Tampilkan pesan dan cara memperbaikinya/]
  I -- Ya --> J
  J --> E
  H -- Ya --> K[Mulai transaksi dan kunci baris aspirasi]
  I -- Tidak --> K
  K --> L{Aspirasi belum Selesai dan status tidak mundur?}
  L -- Tidak --> M[Batalkan transaksi] --> J
  L -- Ya --> N[(Perbarui aspirasi)]
  N --> O[(Tambah histori_aspirasi)]
  O --> P[Simpan transaksi]
  P --> Q[/Tampilkan histori terbaru/] --> Z
```

Baris dikunci dulu baru diperiksa. Kalau dua admin mengubah aspirasi yang sama
bersamaan, yang kedua membaca status terbaru, bukan status lama.
