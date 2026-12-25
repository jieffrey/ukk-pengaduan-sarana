# Analisis Kebutuhan

## Latar belakang

Kerusakan sarana sekolah (AC mati, lampu putus, kursi patah) biasanya
disampaikan secara lisan. Akibatnya laporan mudah terlupa, siswa tidak tahu
tindak lanjutnya, dan sekolah tidak punya catatan untuk menentukan prioritas.

Aplikasi ini mencatat setiap laporan, menampilkan status penyelesaiannya, dan
menyimpan histori penanganannya.

## Pengguna

| Role  | Siapa                           | Aplikasi                         | Login dengan          |
| ----- | ------------------------------- | -------------------------------- | --------------------- |
| Siswa | Siswa yang terdaftar di sekolah | Aplikasi HP, atau web di HP      | NIS dan password      |
| Admin | Petugas sarana dan prasarana    | Web di laptop, tetap jalan di HP | Username dan password |

Tidak ada pendaftaran mandiri. Akun siswa dibuat oleh admin.

Orang yang membuka web sebelum login disebut **pengunjung**. Dia hanya melihat
halaman depan (landing), dan tidak bisa membaca data sekolah.

Web siswa punya fitur yang sama dengan aplikasi HP. Gunanya sebagai cadangan
kalau aplikasi HP tidak bisa dipakai.

Di ruangan bisa dipasang **panel**: alat kecil berisi pembaca kartu, empat tombol,
dan lampu. Panel bukan role dan tidak punya akun. Panel dikenali dari kunci alatnya,
dan hanya bisa melapor dan membaca status untuk ruangannya sendiri.

## Kebutuhan fungsional

### Pengunjung

| Kode | Kebutuhan                                                                           |
| ---- | ----------------------------------------------------------------------------------- |
| P1   | Membaca kegunaan aplikasi di halaman depan web, lalu masuk dari sana                |
| P2   | Mencoba menekan ruangan di denah contoh                                             |
| P3   | Mengikuti perjalanan satu laporan: Menunggu, Diproses, lalu dinilai oleh pelapornya |
| P4   | Mencoba tombol "Saya juga" di contoh laporan                                        |
| P5   | Melihat tampilan aplikasi siswa dan admin, dan membaca jawaban pertanyaan yang umum |

### Siswa

| Kode | Kebutuhan                                                                                   |
| ---- | ------------------------------------------------------------------------------------------- |
| S1   | Login memakai NIS dan logout                                                                |
| S2   | Mengirim aspirasi: ruangan dari denah, kategori, keterangan, dan foto (opsional)            |
| S3   | Melihat status penyelesaian tiap aspirasi miliknya                                          |
| S4   | Melihat histori aspirasi yang pernah dikirim                                                |
| S5   | Melihat umpan balik dari admin                                                              |
| S6   | Melihat progres perbaikan beserta tanggal dan catatannya                                    |
| S7   | Melihat denah sekolah: ruangan mana yang sedang bermasalah                                  |
| S8   | Ikut mendukung aspirasi siswa lain lewat tombol "Saya juga", supaya tidak ada laporan dobel |
| S9   | Menilai hasil perbaikan: "Sudah beres" atau "Masih rusak"                                   |
| S10  | Menerima kabar perubahan pada aspirasi miliknya dan yang dia dukung                         |
| S11  | Melihat pengenalan tiga langkah saat aplikasi HP pertama dibuka, dan membukanya dari Akun   |
| S12  | Mendapat tebakan kategori dari foto, dan bisa menggantinya                                  |
| S13  | Diingatkan di form lapor kalau kerusakan yang sama sudah dilaporkan                         |
| S14  | Melapor dari panel di ruangan: menempelkan kartu, lalu menekan tombol barang yang rusak     |
| S15  | Melihat dari lampu panel apakah barang di ruangan itu sudah dilaporkan atau sedang diproses |

### Admin

| Kode | Kebutuhan                                                                                |
| ---- | ---------------------------------------------------------------------------------------- |
| A1   | Login memakai username dan logout                                                        |
| A2   | Melihat semua aspirasi, disaring per tanggal, bulan, siswa, kategori, ruangan, status    |
| A3   | Mengubah status penyelesaian                                                             |
| A4   | Mengisi umpan balik                                                                      |
| A5   | Menambah catatan progres tanpa mengubah status                                           |
| A6   | Melihat histori tiap aspirasi                                                            |
| A7   | Mengelola data kategori dan siswa                                                        |
| A8   | Melihat dashboard: jumlah, tren per bulan, kategori, dan ruangan yang sering rusak       |
| A9   | Melihat denah sekolah dan menangani laporan langsung dari denah                          |
| A10  | Mengelola gedung dan ruangan, termasuk letaknya di denah                                 |
| A11  | Mencetak laporan bulanan dan mengunduh daftar aspirasi sebagai CSV                       |
| A12  | Mengetahui kalau barang yang sama di ruangan yang sama sudah beberapa kali dilaporkan    |
| A13  | Mengelola panel: memasang di ruangan, mengganti kunci, dan melihat tersambung atau tidak |
| A14  | Mendaftarkan kartu siswa, dan menyalin nomor kartu yang belum terdaftar dari panel       |

## Kebutuhan nonfungsional

- Berjalan di jaringan lokal tanpa internet setelah dependency terpasang.
- Password disimpan dalam bentuk hash, tidak pernah dikirim balik ke pengguna.
- Hak akses diperiksa di backend, bukan cuma disembunyikan di tampilan.
- Identitas pelapor tidak pernah dikirim ke siswa lain, termasuk di JSON.
- Halaman siswa nyaman dipakai di layar 360px.
- Pencarian aspirasi memakai index database.
- Halaman admin memperbarui datanya sendiri kalau ada laporan baru.
- Halaman depan tetap tampil walaupun backend mati, dan isinya tetap lengkap
  tanpa JavaScript.
- Kalau pengguna meminta gerakan dikurangi, halaman depan dan pengenalan langsung
  menampilkan keadaan akhirnya.
- Tebakan kategori dihitung di laptop server, jadi foto siswa tidak dikirim ke
  internet.
- Laporan tetap bisa dikirim saat server ML mati, dan tidak pernah menunggu
  tebakan.
- Pengingat laporan yang sama tidak pernah menahan pengiriman laporan.
- Aplikasi tetap jalan tanpa satu pun panel.
- Kunci alat disimpan sebagai hash, dan hanya dikirim sekali saat dibuat atau diganti.
- Balasan untuk panel tidak memuat data siswa selain nama pemilik kartunya.

## Aturan bisnis

### Mengirim aspirasi

1. Aspirasi baru selalu berstatus **Menunggu**.
2. Aspirasi baru **wajib memilih ruangan** dari denah. Lorong tidak bisa
   dilaporkan. Server menulis `lokasi` dari data ruangan, contoh
   `Ruang 4, Gedung 1 lantai 1`.
3. `lokasi` tidak ikut berubah kalau nama ruangan diganti, karena itu catatan
   saat laporan dikirim. Aspirasi lama yang belum punya ruangan tampil dari
   `lokasi`.
4. Foto berformat JPG, PNG, atau WebP, maksimal 8 MB.
5. Aspirasi yang sudah terkirim tidak bisa diedit atau dihapus siswa.

### Menangani aspirasi

6. Admin hanya bisa memajukan status: Menunggu, Proses, Selesai. Boleh langsung
   dari Menunggu ke Selesai untuk perbaikan yang cepat.
7. Umpan balik **wajib** diisi saat status diubah ke Selesai, dan opsional saat
   diubah ke Proses.
8. Admin tidak bisa mengubah atau menambah catatan di aspirasi yang sudah
   Selesai.
9. Setiap perubahan status dan catatan progres tersimpan di histori bersama
   waktu dan nama adminnya.

Di database nilainya `Proses`, di tampilan tertulis **Diproses**.

### Penilaian

10. Setelah Selesai, pemilik aspirasi memilih satu:
    - **Sudah beres**: waktunya dicatat, dan aspirasi terkunci selamanya.
    - **Masih rusak**, dengan alasan yang wajib diisi: status kembali ke
      Menunggu. Alasannya masuk histori tanpa nama admin, dan umpan balik yang
      lama tetap ada di histori.
11. "Masih rusak" adalah satu-satunya jalan status mundur.

### Saya juga

12. Siswa bisa mendukung aspirasi siswa lain yang masih Menunggu atau Proses,
    satu kali per aspirasi, dan bisa membatalkannya.
13. Pemilik tidak bisa mendukung aspirasinya sendiri. Aspirasi yang sudah Selesai
    tidak bisa didukung lagi.
14. Siswa lain hanya melihat ruangan, kategori, keterangan, tanggal dikirim,
    status, dan jumlah dukungan. Nama, NIS, kelas, foto, umpan balik, dan histori
    hanya untuk pemilik dan admin.

### Kabar

15. Kabar diambil dari histori yang dibuat admin, untuk aspirasi milik siswa itu
    dan yang dia dukung.
16. Untuk aspirasi yang didukung, siswa hanya menerima perubahan status sejak dia
    ikut mendukung, bukan catatannya.
17. Kabar dianggap belum dibaca kalau lebih baru dari terakhir kali siswa membuka
    halaman Kabar.

### Data master

18. Kategori, siswa, dan ruangan yang sudah dipakai aspirasi tidak bisa dihapus.
    Namanya tetap boleh diganti.
19. Nama ruangan tidak boleh dobel dalam satu gedung.
20. Batas hari dan bulan mengikuti zona waktu Asia/Jakarta (WIB).

### Halaman depan dan pengenalan

21. Pengguna web yang sudah login tidak melihat halaman depan. Dia langsung
    diarahkan ke beranda sesuai role-nya.
22. Halaman depan terbuka untuk umum, jadi isinya data contoh yang tetap. Tidak
    ada data yang diambil dari database, dan tidak ada yang terkirim saat
    contohnya ditekan.
23. Pengenalan di HP muncul sekali, hanya untuk siswa yang belum masuk. Menekan
    "Lewati" atau "Masuk" menandainya sudah dilihat.
24. Kalau penanda itu gagal dibaca, aplikasi langsung membuka halaman masuk.
    Pengenalan tidak boleh menahan siswa yang mau melapor.
25. Dari Akun, pengenalan bisa dibuka lagi kapan saja tanpa keluar dari akun.

### Tebakan kategori

26. Yang bisa ditebak hanya AC, Lampu, Proyektor, dan Meja/Kursi. Foto yang
    dikenali sebagai benda lain tidak mendapat tebakan. Model yang dipakai sekarang
    belum punya kelas benda lain, jadi yang menahannya baru batas ragu di aturan 27.
27. Tebakan hanya ditampilkan kalau nilai keyakinannya mencapai batas ragu. Di
    bawah itu, siswa memilih sendiri seperti biasa.
28. Pilihan siswa selalu menang. Tebakan yang datang setelah siswa memilih
    kategori tidak dipakai.
29. Tebakan dicocokkan lewat nama kategori. Kalau admin menghapus kategorinya atau
    mengganti namanya, tebakannya tidak ditampilkan.
30. Foto yang dikirim untuk ditebak tidak disimpan. Yang disimpan hanya foto di
    laporan yang dikirim.
31. Database tidak mencatat apakah kategorinya hasil tebakan atau pilihan siswa.

### Laporan yang sama

32. Pengingat muncul di form lapor kalau di ruangan itu ada laporan dengan kategori
    yang sama dan belum Selesai.
33. Laporan yang sudah Selesai tidak memunculkan pengingat. Barang yang rusak lagi
    beberapa bulan kemudian dilaporkan seperti biasa.
34. Pengingat hanya mengingatkan. Siswa tetap bisa mengirim laporan baru, dan
    isian yang sudah diketik tidak hilang.
35. Laporan disebut berulang kalau di ruangan itu ada laporan lain dengan kategori
    yang sama, dalam 6 bulan sampai laporan itu dikirim. Jumlahnya hanya terlihat
    oleh admin.
36. Yang dihitung adalah laporannya, bukan kerusakannya. Dua laporan bisa tentang
    kejadian yang sama, dan ruangan dengan dua AC dihitung bersama. Karena itu
    tulisannya "sudah 3 kali dilaporkan", bukan "sudah 3 kali rusak".
37. Kategori Lainnya tidak memunculkan pengingat dan tidak dihitung berulang,
    karena isinya bisa barang apa saja. Laporan lama tanpa ruangan juga tidak
    dihitung berulang.

### Panel di ruangan

38. Satu ruangan paling banyak punya satu panel. Lorong tidak bisa dipasangi panel.
39. Kunci alat dibuat server dan hanya tampil sekali. Kalau diganti, kunci yang
    lama langsung ditolak.
40. Ruangan di laporan selalu ruangan tempat panelnya didaftarkan, bukan yang
    disebut alatnya.
41. Siswa dikenali dari nomor kartunya (UID). Satu kartu hanya untuk satu siswa.
    Siswa tanpa kartu tetap melapor lewat aplikasi.
42. Kartu yang belum terdaftar ditolak. Nomornya dicatat di panel itu, supaya admin
    bisa menyalinnya ke data siswa.
43. Tombolnya hanya AC, Lampu, Proyektor, dan Meja/Kursi, sama dengan yang bisa
    ditebak dari foto. Kalau admin menghapus kategorinya atau mengganti namanya,
    lampunya mati dan laporannya ditolak.
44. Kalau belum ada laporan aktif untuk barang itu, tombolnya membuat laporan baru
    dengan keterangan "Dilaporkan lewat panel di ruangan." Kalau sudah ada, siswa
    ikut di laporan itu dengan aturan "Saya juga".
45. Kalau ada beberapa laporan aktif untuk barang yang sama, yang dipakai satu:
    yang Proses dulu, lalu yang paling lama. Laporan itu juga yang menentukan
    lampunya.
46. Siswa yang sudah melapor atau ikut di salah satu laporan aktif barang itu
    ditolak. Jadi permintaan yang terkirim dua kali tidak membuat laporan dobel.
47. Panel disebut tersambung kalau menghubungi backend dalam 30 detik terakhir.

## Metode pengembangan

Memakai **Waterfall**. Kebutuhannya sudah ditentukan di awal, dan pengerjanya
satu orang, jadi tahap yang berurutan cukup.

| Tahap        | Kegiatan                                                 | Hasil                                                    |
| ------------ | -------------------------------------------------------- | -------------------------------------------------------- |
| Analisis     | Menentukan role, kebutuhan, dan aturan bisnis            | `docs/analisis.md`                                       |
| Desain       | Merancang database, alur program, API, dan tampilan      | `docs/erd.md`, `flowchart.md`, `api.md`, `wireframe.md`  |
| Implementasi | Membuat database, backend, web, HP, model ML, lalu panel | Kode di `backend/`, `web/`, `mobile/`, `ml/`, dan `iot/` |
| Pengujian    | Test otomatis backend dan uji alur tiap aplikasi         | `docs/pengujian.md`, `docs/performa.md`                  |
| Pemeliharaan | Memperbaiki bug yang ditemukan saat pengujian            | Commit perbaikan, `docs/debugging.md`                    |

Tahapan ini dijalankan enam kali, dan tiap putaran dimulai lagi dari analisis:

1. Versi 1.0 dengan semua fitur yang diminta soal.
2. Denah, "Saya juga", penilaian, kabar, dan aplikasi HP.
3. Halaman depan web dan pengenalan di aplikasi HP.
4. Tebakan kategori dari foto.
5. Pengingat laporan yang sama, kerusakan yang berulang, dan latihan ulang model.
6. Panel lapor di ruangan.

Sesudah putaran kelima, aplikasinya dicoba di HP sungguhan, kecepatan query diukur, dan
dokumentasinya dilengkapi. Di putaran keenam alatnya belum ada, jadi panelnya diuji dengan
program tiruan di laptop. Hasil akhirnya ada di [evaluasi.md](evaluasi.md).
