# Catatan debugging

Bug yang benar-benar terjadi selama pengerjaan, urut dari yang pertama ditemukan.
Detail tiap perbaikan bisa dilihat dengan `git show <commit>`.

## Ringkasan

| No  | Bug                                                     | Bagian  | Ditemukan lewat           | Commit               |
| --- | ------------------------------------------------------- | ------- | ------------------------- | -------------------- |
| 1   | `bun test` tidak selesai                                | Test    | Menjalankan test pertama  | `8c6e1ec`            |
| 2   | Karakter NUL di alamat membuat server error 500         | Backend | Memeriksa kode sebelumnya | `fdd51e5`            |
| 3   | Aspirasi tanpa foto ditolak                             | Backend | Test otomatis             | `34efc10`            |
| 4   | Keterangan 500 karakter ditolak kalau berisi baris baru | Backend | Mencoba form di browser   | `89b63b0`            |
| 5   | Umpan balik yang diketik hilang saat backend mati       | Web     | Tes browser               | `3e74e40`            |
| 6   | Pratinjau foto rusak setelah pindah halaman             | Web     | Audit semua halaman       | `e87ad91`            |
| 7   | Halaman error berbahasa Inggris dan menunya hilang      | Web     | Audit semua halaman       | `8a40998`, `9f768cd` |
| 8   | Foto kosong terkirim tanpa pesan                        | Web     | Pengujian, kasus K3       | `69404d0`            |
| 9   | Pesan sesi habis tidak menyebut cara melanjutkan        | Backend | Pengujian, kasus K4       | `99f1890`            |
| 10  | Teks panjang tanpa spasi melebarkan halaman             | Web     | Pengujian, kasus K5       | `b8d3684`            |

Bug nomor 1, 3, dan 5 diperbaiki sebelum kodenya di-commit, jadi commit yang
ditulis sudah berisi versi yang benar.

## 1. `bun test` tidak selesai

- **Gejala:** test yang mengharapkan database menolak data berhenti setelah batas
  waktu 5 detik, lalu proses `bun test` tidak keluar.
- **Sebab:** `expect(promise).rejects` di Bun 1.3.13 menggantung untuk query
  postgres-js yang masih berjalan. Dugaan awal, yaitu koneksi database yang tidak
  ditutup, ternyata salah: setelah koneksi ditutup pun tetap menggantung.
- **Solusi:** error ditangkap dulu dengan `.catch((error) => error)`, baru isinya
  diperiksa.

## 2. Karakter NUL di alamat membuat server error 500

- **Gejala:** `GET /siswa?cari=%00` dan `DELETE /siswa/%00` dibalas 500 dengan
  error PostgreSQL `invalid byte sequence for encoding "UTF8": 0x00`.
- **Sebab:** isi body sudah divalidasi, tapi kata pencarian dan NIS di alamat
  langsung dipakai di query. PostgreSQL tidak bisa menyimpan karakter NUL.
- **Solusi:** keduanya divalidasi juga. Pencarian dibalas 400, NIS yang bukan
  angka dibalas 404.

## 3. Aspirasi tanpa foto ditolak

- **Gejala:** mengirim form tanpa memilih foto dibalas 400.
- **Sebab:** browser tetap mengirim isian foto sebagai file kosong. Kode
  memeriksa nama file yang kosong (`""`), padahal di Bun namanya `undefined`.
- **Solusi:** file berukuran 0 byte dianggap tidak ada foto.

## 4. Keterangan 500 karakter ditolak kalau berisi baris baru

- **Gejala:** penghitung di form menunjukkan 500 dari 500, tapi backend membalas
  "maksimal 500 karakter".
- **Sebab:** saat form dikirim, browser mengubah tiap baris baru dari satu
  karakter (`\n`) menjadi dua (`\r\n`). Teks 500 karakter dengan 48 baris baru
  sampai di backend sebagai 548 karakter.
- **Solusi:** backend mengubahnya kembali menjadi `\n` sebelum menghitung.

## 5. Umpan balik yang diketik hilang saat backend mati

- **Gejala:** admin menekan "Simpan status" saat backend mati, lalu seluruh
  halaman diganti halaman error dan ketikannya hilang.
- **Sebab:** `router.refresh()` dipanggil di blok `finally`, jadi ikut jalan saat
  gagal. Server gagal mengambil data, dan halaman berisi form ikut diganti.
- **Solusi:** halaman dimuat ulang hanya setelah berhasil, atau saat backend
  membalas 409 karena datanya sudah diubah admin lain.

## 6. Pratinjau foto rusak setelah pindah halaman

- **Gejala:** siswa memilih foto, membuka "Aspirasi saya", lalu kembali ke form.
  Fotonya masih terpilih, tapi pratinjaunya gambar rusak.
- **Sebab:** Next.js menyimpan halaman yang ditinggalkan di memori dan menjalankan
  pembersihan `useEffect`. Alamat sementara fotonya dilepas, tapi alamat yang sama
  masih dipakai saat halaman ditampilkan lagi.
- **Solusi:** yang disimpan adalah file-nya. Alamat sementara dibuat di dalam
  `useEffect`, jadi dibuat ulang tiap kali halaman tampil.

## 7. Halaman error berbahasa Inggris dan menunya hilang

- **Gejala:** saat backend mati, muncul "This page couldn't load" dan menu ikut
  hilang.
- **Sebab:** belum ada `error.tsx`, jadi Next.js memakai halaman bawaannya. Layout
  juga mengambil nama pengguna dari backend, sehingga layout ikut gagal.
- **Solusi:** ada `error.tsx` untuk tiap role dengan tombol "Coba lagi". Kalau
  nama pengguna gagal diambil, layout mengosongkan namanya saja.

## 8. Foto kosong terkirim tanpa pesan

- **Gejala:** siswa memilih file `.jpg` berukuran 0 byte, lalu aspirasinya
  terkirim tanpa foto dan tanpa pemberitahuan.
- **Sebab:** akibat dari solusi nomor 3. Backend tidak bisa membedakan foto yang
  rusak dengan foto yang tidak dipilih.
- **Solusi:** form memeriksanya saat foto dipilih dan menampilkan pesan.

## 9. Pesan sesi habis tidak menyebut cara melanjutkan

- **Gejala:** pesannya hanya "Belum login atau sesi sudah habis".
- **Sebab:** pesan di `wajib-login.ts` hanya menjelaskan masalahnya.
- **Solusi:** ditambah "Masuk lagi untuk melanjutkan". Pesan untuk akun yang tidak
  berhak ditambah "Masuk dengan akun yang sesuai".

## 10. Teks panjang tanpa spasi melebarkan halaman

- **Gejala:** nama siswa 95 huruf tanpa spasi membuat header siswa, daftar
  aspirasi admin, dan daftar siswa admin melebar sampai harus digeser. Setelah
  diuji dengan semua kolom berisi teks terpanjang, detail aspirasi admin ternyata
  juga melebar.
- **Sebab:** lebar kolom tabel, flex, dan grid mengikuti kata terpanjang di
  dalamnya. `overflow-wrap: break-word` tidak mengubah hitungan itu.
- **Solusi:** pemotongan kata diatur sekali di `globals.css`, tabel dan header
  memakai `wrap-anywhere`, dan kolom grid dibuat boleh menyusut. Kolom tabel
  diberi lebar minimum supaya kata biasa tidak ikut terpotong.
