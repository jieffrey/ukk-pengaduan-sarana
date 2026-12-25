# Catatan debugging

Bug yang benar-benar terjadi selama pengerjaan, urut dari yang pertama ditemukan.
Detail tiap perbaikan bisa dilihat dengan `git show <commit>`.

## Ringkasan

| No  | Bug                                                     | Bagian  | Ditemukan lewat            | Commit               |
| --- | ------------------------------------------------------- | ------- | -------------------------- | -------------------- |
| 1   | `bun test` tidak selesai                                | Test    | Menjalankan test pertama   | `8c6e1ec`            |
| 2   | Karakter NUL di alamat membuat server error 500         | Backend | Memeriksa kode sebelumnya  | `fdd51e5`            |
| 3   | Aspirasi tanpa foto ditolak                             | Backend | Test otomatis              | `34efc10`            |
| 4   | Keterangan 500 karakter ditolak kalau berisi baris baru | Backend | Mencoba form di browser    | `89b63b0`            |
| 5   | Umpan balik yang diketik hilang saat backend mati       | Web     | Tes browser                | `3e74e40`            |
| 6   | Pratinjau foto rusak setelah pindah halaman             | Web     | Audit semua halaman        | `e87ad91`            |
| 7   | Halaman error berbahasa Inggris dan menunya hilang      | Web     | Audit semua halaman        | `8a40998`, `9f768cd` |
| 8   | Foto kosong terkirim tanpa pesan                        | Web     | Pengujian, kasus K3        | `69404d0`            |
| 9   | Pesan sesi habis tidak menyebut cara melanjutkan        | Backend | Pengujian, kasus K4        | `99f1890`            |
| 10  | Teks panjang tanpa spasi melebarkan halaman             | Web     | Pengujian, kasus K5        | `b8d3684`            |
| 11  | Dialog dan data lama muncul lagi setelah tombol Back    | Web     | Tes browser                | `97ebb78`, `c7d7464` |
| 12  | Ruangan di denah berpindah sendiri dan ketikan hilang   | Web     | Tes browser                | `156f01f`            |
| 13  | Aplikasi HP berhenti saat dibuka di browser             | HP      | Menjalankan pertama kali   | `5baefb1`            |
| 14  | Denah hilang setelah ruangannya jadi tombol             | HP      | Tes browser                | `ba697f0`            |
| 15  | Ruangan yang terpilih bukan yang ditekan                | HP      | Tes browser                | `ba697f0`            |
| 16  | Beranda HP tidak mengambil data setelah login           | HP      | Pengujian, kasus H1        | `f1eface`            |
| 17  | Nama yang panjang terpotong di layar kecil              | Web, HP | Pengujian, kasus T3        | `aeda6cf`, `21db70f` |
| 18  | Ruang 11 tidak bisa ditekan di halaman depan            | Web     | Tes browser                | `b11735e`            |
| 19  | Keterangan ruangan keluar layar dan menimpa tulisan     | Web     | Tangkapan layar            | `b11735e`            |
| 20  | Judul pengenalan patah di tengah kata                   | HP      | Tangkapan layar            | `7c54ee7`            |
| 21  | Garis tipis di tepi denah pengenalan                    | HP      | Tangkapan layar            | `7c54ee7`            |
| 22  | Pengenalan tidak bisa digeser dengan mouse              | HP      | Tes browser                | `7c54ee7`            |
| 23  | Potongan huruf di samping gambar HP                     | Web     | Pemeriksaan akhir          | `11d5404`            |
| 24  | Denah halaman depan terpotong di layar laptop           | Web     | Dipakai di laptop          | `d2eea5e`            |
| 25  | Judul halaman depan hilang di atas denah                | Web     | Dipakai di laptop          | `dd72fe2`            |
| 26  | Barang yang berbeda dianggap gambar kembar              | ML      | Melihat pasangan gambar    | `3b62556`            |
| 27  | Batas ragu selalu 0                                     | ML      | Memeriksa hasil latihan    | `6da76d1`, `913c9f7` |
| 28  | Model gagal diekspor                                    | ML      | Menjalankan pertama kali   | `0ab3904`            |
| 29  | Keterangan tebakan terpotong di tengah kalimat          | Web     | Tangkapan layar            | `48dfa6f`            |
| 30  | Pesan gagal "Saya juga" tertutup tombol kirim           | Web     | Tangkapan layar            | `0d5f660`            |
| 31  | Foto yang sama ada di data latih dan data uji           | ML      | Membandingkan sidik gambar | `2e610e4`            |
| 32  | Geser tabel laporan lewat keyboard bergantung browser   | Web     | Pemeriksaan aksesibilitas  | `0f415bd`            |
| 33  | Nama petak ruangan berbeda dari tulisan di layar        | Web     | Pemeriksaan aksesibilitas  | `49297fb`            |
| 34  | Fokus keyboard hilang setelah dialog ditutup            | Web     | Pemeriksaan keyboard       | `b83e314`            |
| 35  | Nama ruangan kosong di pesan panel tiruan               | Panel   | Tes alur penuh             | `f1113ce`            |

Bug nomor 1, 3, 5, 11 sampai 15, 18 sampai 22, 26 sampai 29, dan 35 diperbaiki sebelum
kodenya di-commit, jadi commit yang ditulis sudah berisi versi yang benar.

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

## 11. Dialog dan data lama muncul lagi setelah tombol Back

- **Gejala:** admin membuka dialog Ubah kategori, menekan Back, lalu Forward.
  Dialognya terbuka lagi. Di beranda siswa, dukungan yang sudah dibatalkan di denah
  masih tampil setelah menekan Back.
- **Sebab:** sama dengan nomor 6. Next.js menyimpan halaman yang ditinggalkan di
  memori, lengkap dengan state dan datanya.
- **Solusi:** hook `useSementara` mengosongkan state saat halaman ditinggalkan, dan
  komponen `MuatUlangSaatKembali` mengambil data lagi saat halaman ditampilkan
  kembali.

## 12. Ruangan di denah berpindah sendiri dan ketikan hilang

- **Gejala:** admin mengetik umpan balik di denah. Saat data diperbarui otomatis,
  panelnya pindah ke ruangan lain dan ketikannya hilang.
- **Sebab:** kalau belum ada yang dipilih, halaman membuka ruangan dengan laporan
  paling lama. Pilihan itu dihitung ulang tiap data diperbarui, jadi bisa berubah.
- **Solusi:** pilihan awal langsung ditulis ke alamat halaman dengan
  `history.replaceState`, jadi tidak dihitung ulang.

## 13. Aplikasi HP berhenti saat dibuka di browser

- **Gejala:** muncul "Cannot manually set color scheme, as dark mode is type
  'media'".
- **Sebab:** NativeWind mengatur tema gelap lewat class, sedangkan bawaan Tailwind
  memakai media query.
- **Solusi:** `darkMode: "class"` di `mobile/tailwind.config.ts`.

## 14. Denah hilang setelah ruangannya jadi tombol

- **Gejala:** setelah tiap ruangan diberi `role="button"` untuk pembaca layar,
  seluruh denah di versi browser aplikasi HP hilang.
- **Sebab:** di browser, role itu diubah menjadi elemen `<button>`. Elemen HTML
  tidak digambar di dalam SVG.
- **Solusi:** di browser dipakai `role="img"` dengan `onClick`, di HP tetap
  `onPress`.

## 15. Ruangan yang terpilih bukan yang ditekan

- **Gejala:** setelah memilih satu ruangan, tekanan berikutnya kadang mengenai
  ruangan sebelahnya.
- **Sebab:** lembar bawah bertambah tinggi begitu laporannya selesai dimuat,
  sehingga denah bergeser di bawah jari.
- **Solusi:** tulisan "Memuat..." dibuat setinggi satu baris laporan, jadi letak
  denah tidak berubah.

## 16. Beranda HP tidak mengambil data setelah login

- **Gejala:** setelah login lewat form, beranda berhenti di "Memuat..." dan tidak
  ada permintaan ke backend. Kalau aplikasinya dibuka ulang, datanya tampil.
- **Sebab:** `useFocusEffect` dari expo-router menunggu kejadian "layar dibuka".
  Saat login, kejadian itu dikirim sebelum hook-nya mulai mendengarkan, dan tidak
  dikirim lagi. Tes sebelumnya memasang sesi langsung tanpa lewat form, jadi tidak
  ketahuan.
- **Solusi:** `use-muat.ts` memakai `useIsFocused`, yang membaca keadaan layar saat
  ini.

## 17. Nama yang panjang terpotong di layar kecil

- **Gejala:** di layar 360px, nama ruangan 30 huruf tanpa spasi keluar dari layar
  HP. Kategori "Stopkontak" tertulis "Stopkonta" lalu "k" di baris berikutnya.
- **Sebab:** judul tidak bisa lebih sempit dari kata terpanjangnya, dan lebar kotak
  kategori dibagi rata tanpa melihat isinya.
- **Solusi:** judul diberi `min-w-0` supaya bisa menyempit, dan lebar terkecil kotak
  kategori mengikuti kata terpanjang di dalamnya.

## 18. Ruang 11 tidak bisa ditekan di halaman depan

- **Gejala:** di layar lebar, semua ruangan di denah halaman depan bisa ditekan
  kecuali Ruang 11.
- **Sebab:** kotak judul lebih lebar dari tulisannya. Bagian kosongnya menutupi
  Ruang 11, jadi tekanannya mengenai judul.
- **Solusi:** kotak tulisan diberi `pointer-events: none`, dan hanya tautan serta
  tombol di dalamnya yang menerima tekanan.

## 19. Keterangan ruangan keluar layar dan menimpa tulisan

- **Gejala:** keterangan yang muncul di dekat ruangan terpotong di layar 360px, dan
  di beberapa ukuran menimpa tulisan lain.
- **Sebab:** letaknya mengikuti ruangan yang ditekan, sedangkan ruang kosong di
  sekitar tiap ruangan berbeda.
- **Solusi:** keterangan selalu tampil di atas Lapangan, karena bagian itu tidak
  pernah berisi ruangan.

## 20. Judul pengenalan patah di tengah kata

- **Gejala:** saat huruf HP diperbesar 1,3 kali, "ruangannya" terpotong jadi dua
  baris di layar 360px.
- **Sebab:** di ukuran itu, katanya lebih lebar dari layar.
- **Solusi:** ukuran dasarnya 40 di layar sempit, dan `maxFontSizeMultiplier`
  membatasi judul paling banyak 1,15 kali. Teks penjelasannya tetap mengikuti
  pengaturan HP.

## 21. Garis tipis di tepi denah pengenalan

- **Gejala:** di layar 412 x 915, ada garis tipis berwarna langkah sebelumnya di
  tepi denah.
- **Sebab:** ketiga langkah bertumpuk. Kalau tingginya bukan bilangan bulat, tepi
  lapisan di bawahnya mengintip satu piksel.
- **Solusi:** lapisan yang sudah tertutup penuh diberi `opacity: 0`.

## 22. Pengenalan tidak bisa digeser dengan mouse

- **Gejala:** di browser, menggeser dengan mouse malah menyeleksi tulisan dan
  langkahnya tidak berpindah. Dengan sentuhan tidak ada masalah.
- **Sebab:** browser menganggap tarikan mouse sebagai seleksi teks, lalu geserannya
  dibatalkan.
- **Solusi:** layar pengenalan diberi `select-none`.

## 23. Potongan huruf di samping gambar HP

- **Gejala:** di halaman depan, satu huruf dari gambar halaman admin mengintip di
  samping gambar HP. Di lebar 768, gambar HP-nya memenuhi setengah layar dan
  menyisakan kolom kosong.
- **Sebab:** gambar HP hampir menutupi menu admin, tetapi kurang beberapa piksel.
  Ukuran untuk tablet belum diatur, jadi memakai ukuran HP.
- **Solusi:** gambar admin digeser dan diperbesar sedikit, dan lebar gambar HP di
  tablet diatur sendiri.

## 24. Denah halaman depan terpotong di layar laptop

- **Gejala:** di layar yang lebar tapi pendek, misalnya 1521 x 742, pojok atas
  Ruang 20 terpotong. Ruangan itu juga tidak bisa ditekan karena tertutup menu.
- **Sebab:** lebar denah hanya dibatasi oleh lebar layar dan 160% tingginya,
  sedangkan sudut kirinya tetap di samping judul. Makin besar denahnya, makin naik
  bagian atasnya. Pengujian sebelumnya tidak memakai ukuran layar seperti ini.
- **Solusi:** lebar denah dibatasi supaya ruangan paling atas selalu berjarak
  3,5rem dari atas layar. Bagian kosong di menu tidak lagi menerima tekanan.

## 25. Judul halaman depan hilang di atas denah

- **Gejala:** di laptop, saat halaman depan digulir, kata "ruangannya." lewat di
  atas Ruang 11. Tulisan dan ruangannya sama-sama putih, jadi tidak terbaca.
- **Sebab:** denah diam di tempat sedangkan judulnya bergerak. Tepi kiri denah
  sengaja masuk ke celah di samping baris judul yang pendek, jadi baris yang
  panjang pasti menabraknya saat digulir.
- **Solusi:** ruangan di denah sekarang mulai di sebelah kanan baris judul
  terpanjang. Denahnya ditaruh di tengah layar, jadi bisa sedikit lebih besar.

## 26. Barang yang berbeda dianggap gambar kembar

- **Gejala:** saat dataset disusun, foto proyektor dan foto bohlam dianggap kembar,
  jadi salah satunya dibuang.
- **Sebab:** sidik gambarnya hanya mencatat apakah satu titik lebih terang dari titik
  di sebelahnya. Foto produk dengan latar putih hampir tidak punya perbedaan itu, jadi
  sidiknya mirip semua.
- **Solusi:** sidiknya diganti dengan gambar abu-abu 16 x 16, lalu dihitung
  korelasinya. Batas 0,93 dipilih setelah pasangan gambarnya dilihat sendiri.

## 27. Batas ragu selalu 0

- **Gejala:** batas ragu yang dipilih script bernilai 0, jadi foto apa pun pasti dapat
  tebakan, termasuk foto monitor.
- **Sebab:** batasnya dicari dari data validasi yang hanya berisi empat kelas, dan
  hampir semuanya ditebak benar. Target 95% benar sudah tercapai tanpa batas.
- **Solusi:** data validasi ditambah foto benda lain, dan tebakan apa pun untuk foto
  itu dihitung salah. Batasnya menjadi 0,94.

## 28. Model gagal diekspor

- **Gejala:** `ekspor.py` berhenti dengan pesan bahwa modelnya belum pernah dipanggil.
- **Sebab:** model yang baru dibuka dari file belum pernah menerima gambar, sedangkan
  ekspor membutuhkan bentuk masukannya.
- **Solusi:** tebakan model Keras untuk data uji dihitung dulu, baru modelnya diekspor.
  Hitungan itu memang dibutuhkan untuk membandingkan hasilnya.

## 29. Keterangan tebakan terpotong di tengah kalimat

- **Gejala:** di layar 360px, "Salah? Pilih yang benar." untuk Meja/Kursi terpotong,
  dan kata "benar." sendirian di baris kedua.
- **Sebab:** judul dan keterangannya satu baris teks, jadi patah di mana saja saat
  tempatnya habis.
- **Solusi:** keterangannya diberi `inline-block`, jadi pindah ke baris kedua dalam
  keadaan utuh.

## 30. Pesan gagal "Saya juga" tertutup tombol kirim

- **Gejala:** di layar 360px, laporannya sudah Selesai saat siswa menekan "Saya juga"
  di pengingat. Tidak terjadi apa-apa, padahal pesannya sebenarnya ada.
- **Sebab:** pesannya ditaruh di bawah daftar laporan. Di layar kecil, bagian itu
  tertutup tombol "Kirim laporan" yang selalu menempel di bawah layar.
- **Solusi:** pesannya dipindah ke bawah judul pengingat, di atas tombol yang ditekan.
  Aplikasi HP memakai susunan yang sama.

## 31. Foto yang sama ada di data latih dan data uji

- **Gejala:** 13 foto latih dan validasi ternyata mirip dengan foto uji, padahal gambar
  kembar sudah dibuang.
- **Sebab:** kembarannya dicari di foto asli. Beberapa foto diunggah lebih dari sekali
  dengan zoom yang berbeda, jadi baru terlihat sama setelah dipotong ke bendanya.
- **Solusi:** setelah dipotong, foto latih dan validasi dibandingkan sekali lagi dengan
  foto uji, dan yang mirip dibuang. Data ujinya tidak diubah. Model yang dipakai server
  dilatih sebelum ini, jadi catatannya ditulis di
  [ml/README.md](../ml/README.md#cara-data-disiapkan).

## 32. Geser tabel laporan lewat keyboard bergantung browser

- **Gejala:** di layar 360px, tabel di halaman Laporan bulanan lebih lebar dari layar.
  axe melaporkan bagian itu tidak bisa dipilih dengan keyboard. Di Microsoft Edge 159
  tabelnya tetap bisa digeser, karena browsernya menambahkan sendiri. Browser yang
  tidak melakukan itu belum dicoba.
- **Sebab:** bagian yang digeser hanya menerima tombol panah kalau bisa dipilih dengan
  Tab. Tabel lain berisi tautan yang bisa dipilih, sedangkan tabel ini tidak.
  Pemeriksaan sebelumnya hanya mencakup halaman siswa dan detail aspirasi admin.
- **Solusi:** pembungkus tabelnya diberi `tabIndex={0}` dan nama, jadi tidak
  bergantung pada browsernya.

## 33. Nama petak ruangan berbeda dari tulisan di layar

- **Gejala:** di halaman Ruangan, petak bertuliskan "Perpus" dikenal pembaca layar dan
  perintah suara sebagai "Perpustakaan". Menyebut tulisan yang terlihat belum tentu
  memilih petak itu.
- **Sebab:** `aria-label` hanya berisi nama lengkap, tanpa label singkat yang tampil.
- **Solusi:** namanya diawali label yang terlihat, menjadi "Perpus, Perpustakaan".

## 34. Fokus keyboard hilang setelah dialog ditutup

- **Gejala:** setelah dialog tambah, ubah, atau hapus ditutup, fokusnya hilang ke awal
  halaman. Pengguna keyboard harus menekan Tab lagi dari menu paling atas. Ini terjadi
  juga di halaman Kategori, Ruangan, dan Siswa.
- **Sebab:** komponen dialognya hanya mengembalikan fokus ke tombol yang dipasang sebagai
  `DialogTrigger`. Dialog di sini dibuka lewat state, jadi tombol itu tidak dikenal.
- **Solusi:** saat dibuka, dialognya mencatat elemen yang sedang fokus. Saat ditutup,
  fokusnya dikembalikan ke elemen itu.

## 35. Nama ruangan kosong di pesan panel tiruan

- **Gejala:** panel dinyalakan saat backend mati, lalu tombolnya ditekan begitu backend
  hidup lagi. Laporannya terkirim, tapi pesannya "Proyektor di dilaporkan." tanpa nama
  ruangan.
- **Sebab:** nama ruangan datang bersama status, yang diambil tiap 5 detik. Tombolnya
  ditekan sebelum status pertama datang.
- **Solusi:** setelah laporannya terkirim, statusnya diambil dulu, baru pesannya ditulis.
