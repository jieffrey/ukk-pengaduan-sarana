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
  F -- Ya --> H[Buat JWT berisi id dan role]
  H --> I{Dari aplikasi HP?}
  I -- Ya --> J[Kirim token di response, simpan di penyimpanan aman HP]
  I -- Tidak --> K[Simpan token di cookie httpOnly]
  J --> L[/Tampilkan beranda siswa/]
  K --> M{Role?}
  M -- Siswa --> L
  M -- Admin --> N[/Tampilkan dashboard admin/]
  L --> O([Selesai])
  N --> O
```

Aplikasi HP hanya untuk siswa, jadi pilihan role hanya ada di web.

## Kirim aspirasi

```mermaid
flowchart TD
  A([Mulai]) --> B[/Siswa memilih ruangan di denah/]
  B --> C{Ada laporan aktif siswa lain di ruangan itu?}
  C -- Ya --> D{Kerusakannya sama?}
  D -- Ya --> E[/Tekan Saya juga/] --> F[(Simpan dukungan)] --> Z([Selesai])
  D -- Tidak --> G
  C -- Tidak --> G[/Isi kategori, keterangan, dan foto/]
  G --> T{Kategori yang sama sudah dilaporkan di ruangan itu?}
  T -- Ya --> U[/Tampilkan pengingat/] --> V{Kerusakannya sama?}
  V -- Ya --> E
  V -- Tidak --> H
  T -- Tidak --> H{Teks valid dan foto maksimal 8 MB?}
  H -- Tidak --> I[/Tampilkan pesan, isian tetap ada/] --> G
  H -- Ya --> J{Ada foto?}
  J -- Ya --> K[Simpan foto dengan nama acak]
  J -- Tidak --> L
  K --> L[Mulai transaksi]
  L --> M[(Simpan input_aspirasi, lokasi ditulis dari data ruangan)]
  M --> N[(Simpan aspirasi berstatus Menunggu)]
  N --> O[(Simpan histori_aspirasi berstatus Menunggu)]
  O --> P{Semua berhasil?}
  P -- Tidak --> Q[Batalkan transaksi dan hapus foto] --> I
  P -- Ya --> R[Simpan transaksi]
  R --> S[/Tampilkan progres aspirasi/] --> Z
```

Setelah foto dipilih, kategorinya ditebak seperti di bagian berikut. Tebakan dan
pengingat berjalan sendiri, jadi laporan bisa dikirim kapan saja.

## Pengingat laporan yang sama

```mermaid
flowchart TD
  A([Mulai]) --> B[(Ambil laporan yang belum Selesai di ruangan itu)]
  B --> C{Berhasil diambil?}
  C -- Tidak --> Z([Tidak ada pengingat])
  C -- Ya --> D[/Kategori terpilih, dari foto atau ditekan siswa/]
  D --> E{Kategorinya Lainnya?}
  E -- Ya --> Z
  E -- Tidak --> F{Ada laporan dengan kategori itu?}
  F -- Tidak --> Z
  F -- Ya --> G[/Tampilkan pengingat, milik sendiri lebih dulu/]
  G --> H{Yang dilakukan siswa?}
  H -- Bukan, ini beda --> I[/Pengingat ditutup, form tetap terisi/]
  I --> J{Kategorinya diganti?}
  J -- Ya --> D
  J -- Tidak --> Y([Kirim laporan seperti biasa])
  H -- Langsung kirim --> Y
  H -- Saya juga --> K{Laporannya masih belum Selesai?}
  K -- Tidak --> L[/Tampilkan pesan, siswa tetap di form/] --> H
  K -- Ya --> M[(Simpan dukungan)] --> N[/Buka denah di ruangan itu/] --> X([Selesai])
```

Laporan yang sudah Selesai tidak pernah ikut diambil. Jadi barang yang rusak lagi
dilaporkan seperti biasa, tanpa pengingat.

## Lapor lewat panel

```mermaid
flowchart TD
  A([Mulai]) --> B[/Siswa menempelkan kartu/]
  B --> C[(Cari siswa dari nomor kartu)]
  C --> D{Kartunya terdaftar?}
  D -- Tidak --> E[(Simpan nomornya di kartu_asing)]
  E --> F[/Lampu merah menyala sebentar/] --> Z([Selesai])
  D -- Ya --> G[/Lampu hijau menyala, siswa menekan tombol barang/]
  G --> H{Kategorinya masih ada?}
  H -- Tidak --> N[/Lampu merah menyala sebentar/]
  H -- Ya --> I[(Ambil laporan aktif barang itu di ruangan panel)]
  I --> J{Siswa sudah melapor atau ikut?}
  J -- Ya --> N
  J -- Tidak --> K{Ada laporan aktif?}
  K -- Tidak --> L[(Simpan laporan baru berstatus Menunggu)]
  K -- Ya --> M[(Simpan dukungan di laporan yang Proses, atau yang paling lama)]
  L --> O[/Lampu barang itu menyala/]
  M --> O
  N --> P{Tombol ditekan lagi dalam 15 detik?}
  O --> P
  P -- Ya --> H
  P -- Tidak --> Q[/Lampu hijau mati/] --> Z
```

Backend memeriksa kunci alat di setiap permintaan, dan ruangannya diambil dari kunci
itu. Kalau kuncinya salah, balasannya 401 dan tidak ada yang tersimpan.

Panel juga mengambil status tiap 5 detik. Jadi lampunya ikut berubah saat admin
memproses laporan, atau saat siswa lain melapor lewat aplikasi.

## Tebakan kategori

```mermaid
flowchart TD
  A([Mulai]) --> B[/Siswa memilih foto/]
  B --> C{Foto JPG, PNG, atau WebP, maksimal 8 MB?}
  C -- Tidak --> D[/Tampilkan pesan foto/] --> B
  C -- Ya --> E[/Tampilkan Mengenali foto.../]
  E --> F[Backend meneruskan foto ke server ML]
  F --> G{Dijawab dalam 5 detik?}
  G -- Tidak --> N
  G -- Ya --> H{Bukan benda lain, dan keyakinan mencapai batas ragu?}
  H -- Tidak --> N
  H -- Ya --> I[(Cari kategori dengan nama itu)]
  I --> J{Kategorinya masih ada?}
  J -- Tidak --> N[/Form tetap seperti biasa, siswa memilih sendiri/]
  J -- Ya --> K{Fotonya masih sama dan siswa belum memilih?}
  K -- Tidak --> N
  K -- Ya --> L[/Kategori terpilih, judulnya Dari fotonya, ini AC/]
  L --> M{Tebakannya benar?}
  M -- Tidak --> O[/Siswa memilih kategori lain/] --> Z([Selesai])
  M -- Ya --> Z
  N --> Z
```

Ragu, server mati, dan terlalu lama diperlakukan sama: tidak ada tebakan dan tidak
ada pesan error. Yang memutuskan ragu adalah server ML, karena batasnya disimpan
bersama modelnya.

## Umpan balik

```mermaid
flowchart TD
  A([Mulai]) --> B[/Admin membuka laporan dari denah atau daftar/]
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

## Penilaian

```mermaid
flowchart TD
  A([Mulai]) --> B[/Siswa membuka aspirasinya yang Selesai/]
  B --> C{Hasil perbaikannya?}
  C -- Sudah beres --> D[Mulai transaksi dan kunci baris aspirasi]
  C -- Masih rusak --> E[/Isi alasan/]
  E --> F{Alasan terisi?}
  F -- Tidak --> G[/Tampilkan pesan dan cara memperbaikinya/] --> E
  F -- Ya --> D
  D --> H{Masih Selesai dan belum dinilai beres?}
  H -- Tidak --> I[Batalkan transaksi] --> J[/Tampilkan kondisi terbaru/] --> Z([Selesai])
  H -- Ya --> K{Dinilai beres?}
  K -- Ya --> L[(Isi dinilai_beres_pada)]
  K -- Tidak --> M[(Status kembali ke Menunggu, umpan balik dikosongkan)]
  M --> N[(Tambah histori_aspirasi berisi alasan, tanpa admin)]
  L --> O[Simpan transaksi]
  N --> O
  O --> P{Dinilai beres?}
  P -- Ya --> Q[/Aspirasi terkunci selamanya/] --> Z
  P -- Tidak --> R[/Aspirasi muncul lagi di denah dan daftar admin/] --> Z
```

Ini satu-satunya jalan status bergerak mundur, dan hanya pemilik aspirasi yang
bisa melakukannya. Umpan balik yang dikosongkan tidak hilang, karena sudah
tercatat di histori saat admin menyelesaikan aspirasi.
