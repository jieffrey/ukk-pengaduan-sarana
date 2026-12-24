# Pengujian

Aplikasi diuji dalam enam putaran, ditulis dari yang terbaru:

- Putaran keenam: panel lapor di ruangan
- Putaran kelima: pengingat laporan yang sama dan laporan yang berulang
- Putaran keempat: tebakan kategori dari foto
- Putaran ketiga: halaman depan dan pengenalan di aplikasi HP
- Putaran kedua: denah, "Saya juga", penilaian, kabar, dan aplikasi HP
- Putaran pertama: versi 1.0

Sesudah putaran kelima, aplikasinya dicoba di [HP sungguhan](#hp-sungguhan). Sesudah
putaran keenam, semua [test otomatis](#test-otomatis) dijalankan ulang.

## Putaran keenam: panel lapor di ruangan

Dijalankan pada 25 Desember 2026 dengan data demo di database khusus pengujian. Web
memakai hasil build dan dibuka di Chromium dengan script.

Alatnya belum ada, jadi yang mengirim laporan adalah
[panel tiruan](../iot/README.md#menjalankan-panel-tiruan), dengan endpoint yang sama. Yang
terbukti di sini adalah backend, web, dan aturan panelnya, bukan ESP32-nya.

### Halaman Panel dan kartu siswa

| No  | Kasus                         | Langkah                                                            | Hasil yang diharapkan           | Hasil sebenarnya                                                                                              | Status |
| --- | ----------------------------- | ------------------------------------------------------------------ | ------------------------------- | ------------------------------------------------------------------------------------------------------------- | ------ |
| N1  | Belum ada panel               | Buka Panel saat daftarnya kosong                                   | Ada penjelasan                  | "Belum ada panel. Siswa tetap bisa melapor lewat web dan aplikasi HP."                                        | Lolos  |
| N2  | Tambah panel                  | Tambah panel untuk Ruang 13, lalu tutup dialognya                  | Kuncinya tampil sekali          | Kunci tampil bersama peringatannya. Setelah ditutup, kuncinya tidak ada lagi di halaman                       | Lolos  |
| N3  | Salin kunci                   | Tekan Salin lewat `localhost` dan lewat alamat IP, lalu tempel     | Sama dengan kuncinya            | Sama persis di keduanya                                                                                       | Lolos  |
| N4  | Satu ruangan satu panel       | Buka lagi Tambah panel                                             | Ruang 13 tidak bisa dipilih     | Tidak ada di pilihan                                                                                          | Lolos  |
| N5  | Panel mulai menyala           | Kirim permintaan dengan kuncinya saat halaman Panel terbuka        | Keadaannya berubah sendiri      | "Belum pernah tersambung" menjadi "Tersambung" setelah 8 detik                                                | Lolos  |
| N6  | Kartu belum terdaftar         | Tempelkan kartu yang tidak dikenal                                 | Nomornya muncul sendiri         | "Kartu belum terdaftar: AA:BB:CC:DD" beserta waktunya muncul setelah 10 detik                                 | Lolos  |
| N7  | Mendaftarkan kartu            | Salin nomornya, lalu tempel di form siswa                          | Tersimpan                       | "Data Cahyo Nugroho disimpan.", dan nomornya hilang dari halaman Panel                                        | Lolos  |
| N8  | Kartu milik siswa lain        | Isi nomor yang sama untuk siswa lain                               | Ditolak dengan alasannya        | "Kartu AA:BB:CC:DD sudah dipakai siswa lain"                                                                  | Lolos  |
| N9  | Bentuk nomor kartu            | Isi nomor yang salah, lalu nomor yang benar dengan huruf kecil     | Ditolak, lalu dirapikan         | "Kartu harus 4 sampai 10 pasang angka atau huruf A-F, contoh 01:02:03:04". Yang kedua tersimpan `0A:0B:0C:0D` | Lolos  |
| N10 | Melepas kartu                 | Kosongkan isian Kartu, lalu simpan                                 | Siswanya tidak punya kartu lagi | Sesuai                                                                                                        | Lolos  |
| N11 | Ganti kunci                   | Ganti kuncinya, lalu coba kunci lama dan baru                      | Hanya kunci baru yang berlaku   | Kunci lama dibalas 401, kunci baru 200                                                                        | Lolos  |
| N12 | Hapus panel                   | Tekan Hapus, lalu setujui                                          | Hilang dari daftar              | "Panel Lab Network dihapus."                                                                                  | Lolos  |
| N13 | Keyboard                      | Tambah panel dan salin kuncinya tanpa mouse                        | Semuanya bisa dijangkau         | Urutannya sesuai tampilan, dan fokus kembali ke tombol pembuka setelah dialog ditutup                         | Lolos  |
| N14 | Layar kecil dan aksesibilitas | Periksa daftar, semua dialog, dan form siswa di lebar 360 dan 1366 | Tampil utuh                     | Tidak bergeser ke samping, area tekan minimal 44 x 44, axe tanpa pelanggaran                                  | Lolos  |

### Panel tiruan dan alur penuh

Kasusnya satu cerita di Ruang 13. Sebelum mulai, Lampu di ruangan itu sudah dilaporkan
lewat aplikasi, dan Adi sudah ikut mendukungnya.

| No  | Kasus                        | Langkah                                                            | Hasil yang diharapkan            | Hasil sebenarnya                                                                                                 | Status |
| --- | ---------------------------- | ------------------------------------------------------------------ | -------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------ |
| R1  | Panel dinyalakan             | Buat panel di web, lalu jalankan panel tiruan dengan kuncinya      | Lampunya sesuai laporan yang ada | Hanya Lampu yang nyala, dan web menampilkan "Tersambung"                                                         | Lolos  |
| R2  | Kartu lewat kartu asing      | Tempelkan kartu Adi dan Bunga, lalu daftarkan lewat web            | Kartunya dikenal                 | Awalnya lampu merah. Setelah didaftarkan, "Halo Adi Pratama" dan "Halo Bunga Lestari"                            | Lolos  |
| R3  | Laporan baru                 | Adi menekan AC                                                     | Laporan tersimpan                | Lampu AC langsung nyala, dan laporannya ada di web atas nama Adi di Ruang 13                                     | Lolos  |
| R4  | Sudah ikut                   | Adi menekan AC lagi, lalu Lampu yang sudah didukungnya di aplikasi | Tidak ada laporan dobel          | "Kamu sudah ikut di laporan ini." untuk keduanya                                                                 | Lolos  |
| R5  | Siswa kedua                  | Bunga menekan AC                                                   | Ikut di laporan Adi              | "Jumlahnya 2 siswa." Di web tetap satu laporan, dengan "1 siswa lain mengalami hal yang sama"                    | Lolos  |
| R6  | Diproses                     | Admin menekan Mulai proses di web                                  | Lampu AC berkedip                | Berkedip setelah 4 detik                                                                                         | Lolos  |
| R7  | Selesai                      | Admin menekan Tandai selesai                                       | Lampu AC mati                    | Mati setelah 5 detik. Bunga mendapat kabar Diproses dan Selesai                                                  | Lolos  |
| R8  | Rusak lagi                   | Adi menekan AC sesudah Selesai                                     | Laporan baru                     | Laporan kedua berstatus Menunggu, dan yang pertama tetap Selesai                                                 | Lolos  |
| R9  | Batas 15 detik               | Tekan tombol, lalu diamkan                                         | Kartunya harus ditempel lagi     | Lampu hijau mati 15 detik setelah tombol terakhir, juga kalau tombol itu ditolak. Lampu merahnya menyala 1 detik | Lolos  |
| R10 | Kunci diganti                | Ganti kuncinya saat panel menyala                                  | Kunci lama ditolak               | "Kunci alat salah atau sudah diganti.", dan programnya tidak berhenti. Dengan kunci baru jalan lagi              | Lolos  |
| R11 | Backend mati                 | Matikan backend, tekan tombol, lalu hidupkan lagi                  | Tersambung lagi sendiri          | "Tidak tersambung" setelah 4,5 detik, tombolnya ditolak, lalu tersambung 3,3 detik setelah backend hidup         | Lolos  |
| R12 | Dinyalakan saat backend mati | Jalankan panel, hidupkan backend, lalu langsung melapor            | Tetap jalan                      | "Meja/Kursi di Ruang 13 dilaporkan."                                                                             | Lolos  |
| R13 | Panel dihapus                | Hapus panelnya di web                                              | Alatnya ditolak                  | Ditolak, dan kelima laporan yang pernah dikirimnya tetap ada                                                     | Lolos  |
| R14 | Data rahasia                 | Cari kunci alat, hash-nya, dan nomor kartu                         | Tidak bocor                      | Tidak ada kunci maupun hash di log backend, dan tidak ada nomor kartu di balasan untuk siswa                     | Lolos  |

### Tanpa panel

Dijalankan saat tidak ada satu pun panel, dengan sambungan ke luar komputer diblokir di
browsernya. Aplikasi HP dibuka di browser dari hasil build.

| No  | Kasus                     | Langkah                                                        | Hasil yang diharapkan     | Hasil sebenarnya                                         | Status |
| --- | ------------------------- | -------------------------------------------------------------- | ------------------------- | -------------------------------------------------------- | ------ |
| R15 | Web siswa dan admin       | Siswa mengirim laporan, lalu admin memprosesnya sampai Selesai | Seperti biasa             | Terkirim, lalu Selesai dan menunggu penilaian            | Lolos  |
| R16 | Aplikasi HP               | Login, buka semua halaman, lalu kirim laporan                  | Seperti biasa             | Semua halaman terisi, dan laporannya muncul di web admin | Lolos  |
| R17 | Tidak bergantung internet | Catat semua permintaan browser selama R15 dan R16              | Hanya ke komputer sendiri | Hanya ke `localhost`                                     | Lolos  |

### Hasil putaran keenam

31 kasus, semuanya lolos. Dua bug ditemukan selama pengerjaan dan diperbaiki sebelum hasil
di atas, yaitu [Bug 34 dan 35](debugging.md#ringkasan). Hasil simulasi rangkaiannya ada di
[iot/README.md](../iot/README.md#hasil-uji-di-wokwi).

## Putaran kelima: pengingat dan laporan berulang

Dijalankan pada 24 Desember 2026 dengan data demo di database khusus pengujian. Web
dan aplikasi HP memakai hasil build dan dibuka di Microsoft Edge dengan script
Playwright. Semua kasus dijalankan saat sambungan ke luar komputer diblokir, dan tidak
ada permintaan ke internet dari browser, web, backend, maupun server ML.

### Pengingat di form lapor

Semua kasus dijalankan di web dan aplikasi HP, di lebar 360.

| No  | Kasus                          | Langkah                                                      | Hasil yang diharapkan                  | Hasil sebenarnya                                                                               | Status |
| --- | ------------------------------ | ------------------------------------------------------------ | -------------------------------------- | ---------------------------------------------------------------------------------------------- | ------ |
| G1  | Laporan siswa lain             | Pilih kategori yang sudah dilaporkan di ruangan itu          | Pengingat muncul                       | Tampil keterangannya, tanggal, status, dan jumlah siswanya                                     | Lolos  |
| G2  | Ikut lewat pengingat           | Tekan Saya juga, lalu tombol kembali                         | Tersimpan, dan form tidak terbuka lagi | Denah terbuka di ruangan itu dengan tulisan Sudah ikut. Form yang dibuka lagi kosong           | Lolos  |
| G3  | Sudah pernah ikut              | Pilih kategori yang laporannya sudah didukung                | Tidak bisa ikut dua kali               | "Kamu sudah ikut di laporan ini", tanpa tombol Saya juga                                       | Lolos  |
| G4  | Laporan milik sendiri          | Pilih kategori yang sudah dilaporkan sendiri                 | Diarahkan ke laporannya                | "Kamu sudah melaporkan ini", dan Lihat progres membuka laporannya                              | Lolos  |
| G5  | Beberapa laporan               | Pilih kategori yang punya tiga laporan                       | Semuanya tampil                        | Milik sendiri paling atas, lalu yang paling banyak didukung. Tombol Bukan, ini beda hanya satu | Lolos  |
| G6  | Pengingat ditutup              | Tekan Bukan, ini beda, lalu ganti kategorinya dan kembali    | Tertutup sampai kategorinya diganti    | Isian tetap ada. Menekan kategori yang sama tidak membukanya, menggantinya membuka lagi        | Lolos  |
| G7  | Laporan yang sudah Selesai     | Pilih kategori yang semua laporannya Selesai, lalu kirim     | Tidak ada pengingat                    | Tidak muncul, laporannya terkirim, dan laporan baru itu langsung diingatkan                    | Lolos  |
| G8  | Selesai saat pengingat terbuka | Admin menyelesaikan laporannya, lalu siswa menekan Saya juga | Ada pesan, form tetap terbuka          | "Aspirasi ini sudah Selesai. Kalau masih rusak, kirim laporan baru", dan laporan baru terkirim | Lolos  |
| G9  | Tanpa pengingat                | Pilih Lainnya, lalu kategori yang belum dilaporkan           | Tidak ada pengingat                    | Tidak muncul di keduanya                                                                       | Lolos  |
| G10 | Pengingat diabaikan            | Kirim laporan saat pengingat masih terbuka                   | Tetap terkirim                         | Terkirim                                                                                       | Lolos  |
| G11 | Kategori dari foto             | Pilih foto AC di ruangan yang AC-nya sudah dilaporkan        | Pengingat muncul                       | Kategorinya terpilih dari foto, lalu pengingatnya muncul                                       | Lolos  |
| G12 | Data pengingat gagal diambil   | Backend dibuat membalas 500 untuk daftar laporan             | Form seperti biasa                     | Tidak ada pengingat dan tidak ada pesan                                                        | Lolos  |
| G13 | Server ML mati                 | Pilih foto, lalu tekan kategorinya sendiri                   | Pengingat tetap muncul                 | Tidak ada tebakan dan tidak ada pesan, dan pengingatnya muncul setelah kategori ditekan        | Lolos  |
| G14 | Pembaca layar                  | Periksa halaman saat pengingat muncul                        | Dibacakan tanpa memindah fokus         | Ada di dalam `aria-live="polite"`, dan fokus tidak berpindah                                   | Lolos  |

### Laporan berulang di web admin

| No  | Kasus           | Langkah                                               | Hasil yang diharapkan             | Hasil sebenarnya                                                                        | Status |
| --- | --------------- | ----------------------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------- | ------ |
| B1  | Detail aspirasi | Buka laporan kedua, laporan pertama, dan laporan lain | Keterangan hanya di laporan kedua | "Meja/Kursi di Ruang 7 sudah 2 kali dilaporkan dalam 6 bulan." Di dua lainnya tidak ada | Lolos  |
| B2  | Riwayatnya      | Tekan Lihat riwayatnya                                | Daftar yang sudah disaring        | Berisi kedua laporannya                                                                 | Lolos  |
| B3  | Panel denah     | Pilih Ruang 7 di denah, lebar 1366 dan 360            | Keterangan yang sama              | Muncul, dan halamannya tidak bergeser ke samping                                        | Lolos  |

### Hasil putaran kelima

17 kasus, semuanya lolos. Satu bug ditemukan dan diperbaiki sebelum putaran ini, yaitu
[Bug 30](debugging.md#ringkasan). Bug 31 terjadi saat menyusun data untuk
[percobaan kelas kelima](../ml/README.md#percobaan-kelas-kelima).

## Putaran keempat: tebakan kategori dari foto

Dijalankan pada 24 Desember 2026 dengan data demo di database khusus pengujian. Web
dan aplikasi HP memakai hasil build dan dibuka di Microsoft Edge dengan script
Playwright: web di lebar 360 dan 1366, aplikasi HP di lebar 360. Semua kasus dijalankan
di keduanya, kecuali T14 yang hanya di web.

Fotonya diambil dari data uji, jadi belum pernah dilihat model saat dilatih. Tebakannya
selalu dari model yang asli. Di kasus T5 dan T10 sampai T14, jawabannya lewat server
perantara yang bisa menahannya 1,5 sampai 4 detik, karena jawaban aslinya terlalu cepat
untuk diuji.

| No  | Kasus                                | Langkah                                                  | Hasil yang diharapkan                           | Hasil sebenarnya                                                                         | Status |
| --- | ------------------------------------ | -------------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------- | ------ |
| T1  | Satu foto tiap kelas                 | Pilih foto AC, lampu, proyektor, lalu meja               | Kategorinya terpilih                            | Keempatnya benar, dan judulnya menjadi "Dari fotonya, ini AC. Salah? Pilih yang benar."  | Lolos  |
| T2  | Benda lain, model ragu               | Pilih foto benda lain yang ditolak model                 | Form seperti biasa                              | Judul tetap "Apa yang rusak?", tidak ada yang terpilih                                   | Lolos  |
| T3  | Benda lain, tebakannya keliru        | Pilih foto router, lalu tekan Lainnya                    | Siswa bisa membetulkan                          | Sempat terpilih Proyektor. Setelah ditekan, yang terpilih Lainnya                        | Lolos  |
| T4  | AC yang jauh di ruangan penuh        | Pilih foto ruang tamu yang ada AC-nya, lalu tekan AC     | Siswa bisa membetulkan                          | Ditebak Meja/Kursi karena sofanya lebih besar. Setelah ditekan, yang terpilih AC         | Lolos  |
| T5  | Tebakan diganti siswa                | Setelah AC terpilih, tekan Lampu, lalu ganti fotonya     | Pilihan siswa tetap                             | Tetap Lampu, dan judulnya kembali "Apa yang rusak?"                                      | Lolos  |
| T6  | Foto diganti cepat dua kali          | Pilih tiga foto berturut-turut                           | Yang dipakai foto terakhir                      | Tebakannya untuk foto ketiga                                                             | Lolos  |
| T7  | Server ML mati sejak awal            | Jalankan tanpa server ML, pilih foto, lalu kirim         | Form seperti biasa                              | Tidak ada pesan error, dan laporannya terkirim                                           | Lolos  |
| T8  | Server ML mati di antara dua foto    | Pilih foto, matikan server ML, ganti fotonya, lalu kirim | Tebakan pertama tetap, yang kedua tidak ada     | Sesuai, dan laporannya terkirim                                                          | Lolos  |
| T9  | Kirim dengan tebakan                 | Pilih foto, lalu kirim tanpa mengubah kategorinya        | Laporan tersimpan dengan kategori hasil tebakan | Sesuai                                                                                   | Lolos  |
| T10 | Menunggu tebakan                     | Pilih foto saat jawaban ditahan                          | "Mengenali foto..." tampil                      | Tampil di sebelah judul, lalu hilang setelah tebakannya datang                           | Lolos  |
| T11 | Tebakan datang terlambat             | Pilih foto, tekan Lainnya sebelum tebakannya datang      | Pilihan siswa tetap                             | Tetap Lainnya                                                                            | Lolos  |
| T12 | Foto dihapus sebelum tebakannya jadi | Pilih foto, lalu tekan Hapus foto                        | Tebakannya batal                                | Tidak ada yang terpilih                                                                  | Lolos  |
| T13 | Kirim sebelum tebakannya jadi        | Pilih foto, isi form, lalu kirim saat jawaban ditahan    | Tidak menunggu                                  | Terkirim dalam 51 ms di web dan 44 ms di aplikasi HP, padahal jawabannya ditahan 4 detik | Lolos  |
| T14 | Server ML mati saat sedang menebak   | Matikan servernya saat "Mengenali foto..." masih tampil  | Form seperti biasa                              | Tulisannya hilang tanpa pesan error, dan laporannya terkirim                             | Lolos  |

Kasus T1 sampai T4 dan T6 sampai T9 dijalankan saat sambungan ke luar komputer
diblokir. Tidak ada permintaan ke internet dari browser, web, maupun server ML.

### Hasil putaran keempat

14 kasus, semuanya lolos. Di T3 dan T4 tebakannya memang keliru, dan yang diuji adalah
apakah siswa bisa membetulkannya. Seberapa sering modelnya salah ditulis di
[ml/README.md](../ml/README.md#hasil). Yang rusak selama pengerjaan dicatat sebagai
[Bug 26 sampai 29](debugging.md#ringkasan).

## Putaran ketiga: halaman depan dan pengenalan

Dijalankan pada 24 Desember 2026 dengan data demo di database khusus pengujian.
Web memakai hasil `bun run build`, dan aplikasi HP dibuka di browser. Semua kasus
dijalankan di Microsoft Edge dengan script Playwright, lalu tangkapan layarnya
diperiksa satu per satu.

Sejak putaran ini, alamat `/` tanpa login menampilkan halaman depan. Di putaran
kedua (kasus M1), alamat itu masih diarahkan ke halaman masuk.

### Halaman depan

| No  | Kasus                                  | Langkah                                                      | Hasil yang diharapkan                   | Hasil sebenarnya                                                                                                  | Status |
| --- | -------------------------------------- | ------------------------------------------------------------ | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------ |
| L1  | Berbagai ukuran layar                  | Buka `/` tanpa login di lebar 360, 768, 1280, dan 1920       | Tampil utuh                             | Tidak bergeser ke samping, dan tulisannya tidak menimpa denah                                                     | Lolos  |
| L2  | Mencoba denah                          | Tekan satu ruangan dengan mouse, lalu dengan Enter dan Spasi | Ruangan terangkat, dan jelas ini contoh | Ruangan terangkat dan kuning, tertulis "Ini contoh, tidak terkirim". Ditekan lagi, kembali semula                 | Lolos  |
| L3  | Digulir cepat dan digulir balik        | Gulir sampai bawah lalu kembali ke atas                      | Tidak ada layar kosong                  | Semua bagian terisi, dan denah tetap di tempat yang sama di empat layar pertama                                   | Lolos  |
| L4  | Contoh penilaian                       | Tekan Masih rusak, lalu Sudah beres                          | Ruangan mengikuti pilihannya            | Masih rusak membuat ruangan dan bidangnya kuning, Sudah beres membuatnya putih                                    | Lolos  |
| L5  | Contoh Saya juga                       | Tekan dua kali                                               | Bertambah satu, lalu batal              | 4 siswa, 5 siswa, lalu 4 siswa lagi                                                                               | Lolos  |
| L6  | Sudah login                            | Buka `/` sebagai admin dan sebagai siswa                     | Langsung ke halamannya masing-masing    | Diarahkan ke `/admin` dan `/siswa`, dan halaman depan tidak sempat terlihat. Setelah keluar, halaman depan tampil | Lolos  |
| L7  | Backend mati                           | Matikan backend, buka `/` dengan dan tanpa sesi lama         | Tetap tampil                            | Keduanya 200 dan isinya lengkap                                                                                   | Lolos  |
| L8  | Gerakan dikurangi atau JavaScript mati | Buka `/` dengan masing-masing pengaturan                     | Isinya tetap lengkap                    | Semua bagian tampil berurutan, tiap bab dengan denahnya sendiri                                                   | Lolos  |
| L9  | Aksesibilitas                          | Pakai keyboard, ukur area tekan, jalankan axe di empat lebar | Bisa dipakai tanpa mouse                | Fokus selalu terlihat, area tekan minimal 44 x 44, axe tanpa pelanggaran                                          | Lolos  |

### Pengenalan di aplikasi HP

| No  | Kasus                         | Langkah                                                                         | Hasil yang diharapkan                    | Hasil sebenarnya                                                                                                                      | Status |
| --- | ----------------------------- | ------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| P1  | Pertama kali dibuka           | Buka aplikasi tanpa pernah login                                                | Pengenalan tampil, lalu ke halaman masuk | Tiga langkah tampil, dan Masuk membuka halaman masuk                                                                                  | Lolos  |
| P2  | Dilewati                      | Tekan Lewati, lalu buka ulang aplikasinya                                       | Tidak tampil lagi                        | Langsung ke halaman masuk                                                                                                             | Lolos  |
| P3  | Memilih ruangan               | Tekan Ruang 21 di langkah 1, lalu Lanjut                                        | Ruangan yang sama dipakai sampai akhir   | Ruang 21 kuning di langkah 2. Tanpa memilih, yang dipakai Ruang 22                                                                    | Lolos  |
| P4  | Digeser                       | Geser kiri dan kanan di atas denah dan di atas tulisan                          | Pindah satu langkah                      | Sesuai arahnya. Geseran pendek tidak memindahkan langkah, dan geser kiri di langkah 3 tidak menutup pengenalan                        | Lolos  |
| P5  | Dibuka dari Akun              | Tekan Lihat pengenalan di Akun                                                  | Kembali ke Akun setelah selesai          | Tombol terakhirnya Selesai. Selesai dan Lewati sama-sama kembali ke Akun                                                              | Lolos  |
| P6  | Penyimpanan gagal dibaca      | Buat pembacaan penandanya gagal, lalu buka aplikasi                             | Siswa tidak tertahan                     | Langsung ke halaman masuk                                                                                                             | Lolos  |
| P7  | Sudah login sebelum pembaruan | Buka aplikasi dengan sesi lama, lalu keluar                                     | Pengenalan tidak tampil                  | Langsung ke beranda, dan setelah keluar ke halaman masuk                                                                              | Lolos  |
| P8  | Layar kecil dan huruf besar   | Buka di 360 x 640 dan 412 x 915, lalu perbesar tulisannya 1,3 kali di 360 x 640 | Tidak ada yang terpotong                 | Semuanya muat tanpa digulir. Yang mengecil denahnya                                                                                   | Lolos  |
| P9  | Gerakan dikurangi             | Buka dengan pengaturan gerakan dikurangi, tekan Lanjut                          | Langsung berpindah                       | Langkahnya berganti tanpa gerakan                                                                                                     | Lolos  |
| P10 | Aksesibilitas                 | Baca judul untuk pembaca layar, ukur area tekan, jalankan axe di tiga langkah   | Hanya langkah yang tampil yang terbaca   | "Langkah 1 dari 3. Tunjuk ruangannya." dan seterusnya, area tekan minimal 44 x 44, axe tanpa pelanggaran, kontras teks minimal 6,48:1 | Lolos  |

### Hasil putaran ketiga

19 kasus, semuanya lolos di pengujian terakhir. Web dan aplikasi HP juga berhasil
di-build dengan cache kosong saat sambungan ke internet dialihkan ke alamat yang
tidak ada. Yang rusak selama pengerjaan dicatat sebagai
[Bug 18 sampai 23](debugging.md#ringkasan).

Setelah itu ditemukan [Bug 24](debugging.md#ringkasan) saat halamannya dipakai di
laptop. Perbaikannya diuji di Chromium pada 11 ukuran layar dari 1024 x 768 sampai
2560 x 1300: Ruang 20 terlihat utuh dan bisa ditekan di semuanya.

[Bug 25](debugging.md#ringkasan) diperbaiki sesudahnya dan diuji di 11 ukuran layar
yang sama: ruangan tidak lagi tertimpa judul, dan Ruang 11, Ruang 20, serta Lab RPL
bisa ditekan di semuanya.

### Web siswa di layar lebar

Diuji pada 24 Desember 2026 di Chromium dengan hasil `bun run build`:

- Di lebar 360, delapan halaman siswa sama persis dengan versi sebelumnya
- Di lebar 768, 1024, dan 1521 tidak ada halaman yang melebar ke samping
- Alur penuh di 1366 x 700: login, Saya juga, pilih ruangan, lapor dengan foto,
  lalu progresnya terbuka
- Batang gulir tidak tampil, dan halamannya tetap bisa digulir

## Putaran kedua: denah dan aplikasi HP

Dijalankan pada 24 Desember 2026 di instalasi baru: repository di-clone ulang,
database dikosongkan, lalu langkah di `README.md` diikuti sampai ketiga aplikasi
jalan.

| Bagian   | Yang dipakai                                                                                                       |
| -------- | ------------------------------------------------------------------------------------------------------------------ |
| Browser  | Microsoft Edge, dikendalikan script Playwright                                                                     |
| Layar    | Admin 1366 x 768, web siswa 360 x 740, aplikasi HP 390 x 844 dan 360 x 740                                         |
| Aplikasi | Web hasil `bun run build`, aplikasi HP lewat `npx expo start --web --offline`, backend Bun 1.3.13, PostgreSQL 18.4 |
| Data     | Data demo dari `bun run seed`, ditambah data yang dibuat selama tes                                                |

Kasusnya satu cerita. Admin menambah ruangan, kategori, dan akun Gilang. Gilang
melapor dari HP, dan Bunga ikut mendukung lewat web. Admin menanganinya dari denah
sampai Selesai. Gilang menilai masih rusak, lalu setelah diperbaiki lagi menilai
sudah beres.

### Masuk dan hak akses

| No  | Kasus                         | Langkah                                           | Hasil yang diharapkan                      | Hasil sebenarnya                                                                          | Status |
| --- | ----------------------------- | ------------------------------------------------- | ------------------------------------------ | ----------------------------------------------------------------------------------------- | ------ |
| M1  | Belum login                   | Buka `/`, `/admin`, dan `/siswa/riwayat`          | Diarahkan ke halaman masuk                 | Ketiganya diarahkan ke `/login`                                                           | Lolos  |
| M2  | Password salah                | Masuk dengan password `salah` di web admin dan HP | Ditolak dengan pesan                       | Admin: "Username atau password salah". HP: "NIS atau password salah"                      | Lolos  |
| M3  | Tombol kembali setelah keluar | Tekan Keluar, lalu tombol kembali                 | Data tidak tampil lagi                     | Web dan HP tetap di halaman masuk, data tidak tampil                                      | Lolos  |
| M4  | Sesi HP tidak berlaku         | Buka aplikasi HP dengan token yang tidak berlaku  | Kembali ke halaman masuk dengan penjelasan | Kembali ke halaman masuk dengan pesan "Sesimu sudah habis. Masuk lagi untuk melanjutkan." | Lolos  |

### Aplikasi HP

| No  | Kasus                            | Langkah                                                              | Hasil yang diharapkan                        | Hasil sebenarnya                                                                                                                                    | Status |
| --- | -------------------------------- | -------------------------------------------------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| H1  | Siswa baru                       | Masuk dengan akun yang baru dibuat admin                             | Ada ajakan melapor                           | Masuk, lalu tampil "Kamu belum pernah melapor" dan tombol Buka denah                                                                                | Lolos  |
| H2  | Ruangan baru di denah            | Di denah, tekan ruangan yang baru dibuat admin, lalu Lapor kerusakan | Form lapor terbuka untuk ruangan itu         | Ruang 28 bisa ditekan, "Belum ada laporan", lalu terbuka "Lapor, Ruang 28"                                                                          | Lolos  |
| H3  | Form kosong                      | Tekan Kirim laporan tanpa mengisi, lalu pilih kategori saja          | Tidak terkirim, isian yang kurang disebutkan | "Pilih dulu apa yang rusak." lalu "Ceritakan dulu kerusakannya."                                                                                    | Lolos  |
| H4  | Backend mati saat mengirim       | Isi semua dan pilih foto 9,9 MB, matikan backend, lalu kirim         | Ada pesan, isian tidak hilang                | "Server di http://localhost:4000 tidak bisa dihubungi. Pastikan HP dan laptop ada di jaringan yang sama, lalu coba lagi.", isian dan foto tetap ada | Lolos  |
| H5  | Kirim laporan dengan foto 9,9 MB | Hidupkan backend, lalu kirim lagi                                    | Tersimpan, foto di bawah 8 MB                | Tersimpan (Ruang 28, Gedung 1 lantai 1, Menunggu, dengan foto), foto dikecilkan jadi 0,54 MB, halaman progres terbuka                               | Lolos  |
| H6  | Progres di HP                    | Admin memproses dan menulis catatan, lalu siswa kembali ke aplikasi  | Status dan catatan terbaru tampil            | Setelah kembali ke aplikasi: status Diproses, catatan "Stopkontak pengganti sudah dibeli.", "1 siswa lain mengalami hal yang sama."                 | Lolos  |
| H7  | Kabar di HP                      | Buka Kabar, lalu kembali ke Beranda                                  | Ada tanda baru, lalu hilang setelah dibaca   | Lonceng "Kabar, 2 baru", berisi "Sekarang Diproses" dan "Ada catatan baru". Setelah dibuka, tandanya hilang                                         | Lolos  |
| H8  | Masih rusak                      | Setelah Selesai, tekan Masih rusak tanpa alasan, lalu isi alasannya  | Alasan wajib, status kembali ke Menunggu     | Tanpa alasan: "Tulis dulu apa yang masih rusak." Dengan alasan: "Laporanmu dibuka lagi dan kembali menunggu petugas."                               | Lolos  |

### Web siswa

| No  | Kasus                              | Langkah                                                                                          | Hasil yang diharapkan                               | Hasil sebenarnya                                                                                                                                                      | Status |
| --- | ---------------------------------- | ------------------------------------------------------------------------------------------------ | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| W1  | Saya juga                          | Siswa lain memilih ruangan yang sama di denah, lalu menekan Saya juga, Sudah ikut, dan Saya juga | Dukungan bertambah satu dan bisa dibatalkan         | "Stopkontak, sudah dilaporkan 1 siswa". Dukungan 1 setelah ditekan, 0 setelah dibatalkan, 1 setelah ditekan lagi                                                      | Lolos  |
| W2  | Membuka laporan siswa lain         | Siswa lain membuka alamat detail dan foto laporan itu                                            | Tidak bisa dilihat                                  | "Halaman tidak ditemukan", fotonya dibalas 404                                                                                                                        | Lolos  |
| W3  | Kabar laporan yang didukung        | Siswa lain membuka Kabar setelah laporannya Selesai                                              | Hanya perubahan status                              | Hanya perubahan status ("Sekarang Diproses" dan "Sudah selesai, laporan yang kamu dukung"), tanpa catatan petugas                                                     | Lolos  |
| W4  | Akun yang sama di web dan HP       | Pelapor masuk di web dengan akun yang sama, lalu menekan Sudah beres                             | Laporan dari HP ada, penilaiannya tampil di HP      | Laporan dari HP ada di riwayat web. Setelah Sudah beres di web ("Makasih, penilaianmu tersimpan."), di HP tertulis "Dinilai sudah beres"                              | Lolos  |
| W5  | Data pelapor di browser siswa lain | Periksa semua response yang diterima browser siswa lain                                          | Tidak ada data pelapor                              | 45 response diperiksa, tidak ada nama, NIS, kelas, foto, atau catatan pelapor                                                                                         | Lolos  |
| W6  | Foto tidak memenuhi syarat         | Pilih file teks, foto 8,5 MB, dan foto 0 byte                                                    | Ditolak dengan alasannya                            | "Foto harus berupa file JPG, PNG, atau WebP.", "Ukuran foto 8,5 MB, maksimal 8 MB. Pilih foto yang lebih kecil.", "File foto ini kosong atau rusak. Pilih foto lain." | Lolos  |
| W7  | Sesi web habis saat mengirim       | Isi form lapor, hapus cookie, lalu kirim                                                         | Pesan menyebut cara melanjutkan, isian tidak hilang | "Belum login atau sesi sudah habis. Masuk lagi untuk melanjutkan", isian tetap ada                                                                                    | Lolos  |
| W8  | Klik ganda dan kode HTML           | Isi keterangan dengan kode HTML, lalu klik Kirim laporan dua kali dengan cepat                   | Satu tersimpan, kodenya tampil sebagai teks         | 1 laporan tersimpan, `<b>tebal</b>` tampil sebagai teks biasa                                                                                                         | Lolos  |

### Web admin

| No  | Kasus                                 | Langkah                                                                         | Hasil yang diharapkan                           | Hasil sebenarnya                                                                                                                                                                | Status |
| --- | ------------------------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| P1  | Dasbor                                | Masuk sebagai admin                                                             | Angka sesuai isi database                       | 5 menunggu, 3 diproses, sama dengan isi database                                                                                                                                | Lolos  |
| P2  | Tambah kategori dan siswa             | Tambah kategori Stopkontak dan siswa Gilang Ramadhan                            | Tersimpan                                       | "Kategori Stopkontak disimpan." dan "Data Gilang Ramadhan disimpan."                                                                                                            | Lolos  |
| P3  | Tambah kelas bernomor                 | Tambah Ruang 28 sampai 29, lalu Ruang 28 lagi                                   | Tersimpan, nomor dobel ditolak                  | "2 ruang ditambahkan." Nomor yang sama: "Ruang 28 sudah ada di Gedung 1. Ganti nama atau nomornya"                                                                              | Lolos  |
| P4  | Daftar memperbarui sendiri            | Biarkan daftar aspirasi terbuka saat siswa mengirim laporan (H5)                | Laporan baru muncul sendiri                     | Laporan baru muncul tanpa memuat ulang, 10 detik setelah terkirim                                                                                                               | Lolos  |
| P5  | Menangani dari denah                  | Di denah, pilih Ruang 28, isi umpan balik, tekan Mulai proses                   | Status dan warna denah berubah                  | Foto dan "1 siswa lain" tampil. Setelah Mulai proses, Ruang 28 berubah jadi diproses                                                                                            | Lolos  |
| P6  | Catatan progres                       | Tambah catatan di halaman detail                                                | Masuk ke perjalanan laporan, status tetap       | Masuk ke perjalanan laporan, status tetap Diproses                                                                                                                              | Lolos  |
| P7  | Selesai tanpa umpan balik, lalu diisi | Tekan Tandai selesai tanpa umpan balik, lalu isi                                | Ditolak dulu, lalu Selesai                      | "Umpan balik wajib diisi sebelum aspirasi diselesaikan", status tetap Proses. Setelah diisi, jadi Selesai                                                                       | Lolos  |
| P8  | Laporan dibuka lagi                   | Biarkan detail terbuka saat siswa menilai masih rusak (H8)                      | Halaman berubah sendiri dan alasannya tampil    | Halaman admin berubah sendiri: status Menunggu, "Masih rusak" dan alasannya tampil                                                                                              | Lolos  |
| P9  | Laporan yang sudah dinilai            | Buka detail setelah dinilai sudah beres, lalu ubah statusnya lewat API          | Tidak bisa diubah lagi                          | "Siswa menilai sudah beres, jadi laporan ini tidak bisa diubah lagi." Permintaan langsung ke API dari admin dan siswa dibalas 409                                               | Lolos  |
| P10 | Ruangan yang dipakai laporan          | Hapus ruangan yang punya laporan, lalu ganti namanya                            | Hapus ditolak, ganti nama boleh                 | Dihapus: "Ruang 28 sudah dipakai aspirasi, jadi tidak bisa dihapus. Namanya masih bisa diganti". Diganti nama jadi Lab Kimia: berhasil, laporannya jadi "Stopkontak, Lab Kimia" | Lolos  |
| P11 | Hapus kategori dan siswa yang dipakai | Hapus kategori dan siswa yang punya laporan                                     | Ditolak dengan alasannya                        | "Kategori masih dipakai aspirasi, jadi tidak bisa dihapus" dan "Siswa punya aspirasi, jadi tidak bisa dihapus"                                                                  | Lolos  |
| P12 | Empat filter, muat ulang, lalu unduh  | Saring siswa, kategori, status, dan bulan, muat ulang halaman, lalu tekan Unduh | Filter tidak hilang, isi CSV sama dengan daftar | 1 laporan, tetap sama setelah dimuat ulang. CSV berisi 1 baris, isian yang diawali `=` diberi tanda kutip                                                                       | Lolos  |
| P13 | Cetak laporan bulan ini               | Buka Cetak laporan, lalu simpan sebagai PDF                                     | Satu bulan penuh di kertas A4                   | Ukuran A4, 10 laporan bulan ini tercantum, menu tidak ikut tercetak                                                                                                             | Lolos  |

### Ketahanan

| No  | Kasus                                 | Langkah                                                                                                                       | Hasil yang diharapkan            | Hasil sebenarnya                                                                                                                                                                                                            | Status |
| --- | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| T1  | Klik ganda di HP                      | Tekan Kirim laporan di HP dua kali dengan cepat                                                                               | Hanya satu yang tersimpan        | 1 laporan tersimpan                                                                                                                                                                                                         | Lolos  |
| T2  | Backend mati lalu hidup lagi          | Matikan backend, buka web admin dan HP, hidupkan lagi, tekan Coba lagi                                                        | Ada pesan, lalu keduanya pulih   | Web: "Data tidak bisa dimuat" dengan kartu Status sistem. HP: "Server di http://localhost:4000 tidak bisa dihubungi. Pastikan HP dan laptop ada di jaringan yang sama, lalu coba lagi." Setelah Coba lagi, dua-duanya pulih | Lolos  |
| T3  | Nama 95 huruf tanpa spasi di HP 360px | Ubah nama siswa jadi 95 huruf dan nama ruangan jadi 30 huruf, semuanya tanpa spasi, lalu buka semua halaman HP di layar 360px | Tidak ada yang keluar dari layar | 7 halaman tetap selebar layar (beranda, denah, riwayat, progres, lapor, kabar, akun)                                                                                                                                        | Lolos  |
| T4  | Tidak bergantung internet             | Catat semua permintaan browser selama pengujian                                                                               | Hanya ke komputer sendiri        | Semua permintaan dari browser hanya ke localhost:3000, localhost:4000, localhost:8081                                                                                                                                       | Lolos  |

### Hasil

37 kasus, semuanya lolos di pengujian terakhir. Dua kasus sempat gagal:

| No  | Yang terjadi                                           | Perbaikan                        |
| --- | ------------------------------------------------------ | -------------------------------- |
| H1  | Setelah masuk, beranda berhenti di "Memuat..."         | [Bug 16](debugging.md#ringkasan) |
| T3  | Nama ruangan yang panjang terpotong di halaman progres | [Bug 17](debugging.md#ringkasan) |

Tulisan "Stopkontak" yang terpotong di form lapor (juga Bug 17) ditemukan saat
memeriksa tangkapan layarnya. Setelah semuanya diperbaiki, 37 kasus itu
dijalankan ulang dari awal.

## Putaran pertama: versi 1.0

Dijalankan pada 24 Desember 2026 di versi 1.0, dengan tampilan lama, sebelum ada
denah dan aplikasi HP. Caranya sama: instalasi baru, lalu semua alur dijalankan di
browser dengan dua role.

| Bagian   | Yang dipakai                                                        |
| -------- | ------------------------------------------------------------------- |
| Browser  | Microsoft Edge, dikendalikan script Playwright                      |
| Layar    | Siswa 360 x 740, admin 1366 x 768                                   |
| Aplikasi | Web hasil `bun run build`, backend Bun 1.3.13, PostgreSQL 18.4      |
| Data     | Data demo dari `bun run seed`, ditambah data yang dibuat selama tes |

Kasus dijalankan berurutan dalam satu cerita: admin menyiapkan kategori dan akun
siswa baru, siswa itu mengirim aspirasi, admin menanganinya sampai Selesai.
Kolom "Hasil sebenarnya" berisi yang tampil di layar atau isi database.

### Masuk dan hak akses

| No  | Kasus                  | Langkah                                      | Hasil yang diharapkan             | Hasil sebenarnya               | Status |
| --- | ---------------------- | -------------------------------------------- | --------------------------------- | ------------------------------ | ------ |
| U1  | Belum login            | Buka `/`                                     | Diarahkan ke halaman masuk        | Diarahkan ke `/login`          | Lolos  |
| U2  | Password salah         | Masuk sebagai admin dengan password `salah`  | Ada pesan, tetap di halaman masuk | "Username atau password salah" | Lolos  |
| U3  | Siswa membuka admin    | Masuk sebagai siswa, buka `/admin`           | Tidak bisa melihat halaman admin  | Diarahkan ke `/siswa`          | Lolos  |
| U4  | Kembali setelah keluar | Tekan Keluar, lalu tombol kembali di browser | Data tidak tampil lagi            | Tetap di `/login`              | Lolos  |

### Alur siswa

| No  | Kasus                      | Langkah                                                           | Hasil yang diharapkan                       | Hasil sebenarnya                                                                                                  | Status |
| --- | -------------------------- | ----------------------------------------------------------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------ |
| S1  | Siswa baru                 | Masuk dengan akun yang baru dibuat admin                          | Ada penjelasan dan ajakan mengirim aspirasi | "Belum ada aspirasi." dan tombol Kirim aspirasi                                                                   | Lolos  |
| S2  | Form kosong                | Tekan Kirim aspirasi tanpa mengisi apa pun                        | Tidak terkirim                              | Browser menahan di isian kategori                                                                                 | Lolos  |
| S3  | Foto tidak memenuhi syarat | Pilih file PDF, lalu foto 6 MB (batas saat itu 5 MB)              | Ditolak dengan alasannya                    | "Foto harus berupa file JPG, PNG, atau WebP." dan "Ukuran foto 6 MB, maksimal 5 MB. Pilih foto yang lebih kecil." | Lolos  |
| S4  | Kirim aspirasi             | Isi kategori, lokasi, keterangan, dan foto, lalu kirim            | Tersimpan dan terbuka halaman detailnya     | Terbuka `/siswa/aspirasi/16`, foto tampil, status Menunggu                                                        | Lolos  |
| S5  | Melihat progres            | Buka detail setelah admin mengubah ke Proses dan menambah catatan | Umpan balik dan catatan tampil              | Keduanya tampil, langkah Selesai bertuliskan "Belum sampai tahap ini"                                             | Lolos  |
| S6  | Melihat hasil akhir        | Buka detail setelah admin menyelesaikan                           | Status Selesai dan histori lengkap          | Selesai, 4 baris histori dengan waktu dan nama petugas                                                            | Lolos  |
| S7  | Aspirasi siswa lain        | Siswa lain membuka alamat detail dan fotonya                      | Tidak bisa dilihat                          | "Halaman tidak ditemukan", foto dibalas 404                                                                       | Lolos  |

### Alur admin

| No  | Kasus                       | Langkah                                                           | Hasil yang diharapkan                       | Hasil sebenarnya                                                            | Status |
| --- | --------------------------- | ----------------------------------------------------------------- | ------------------------------------------- | --------------------------------------------------------------------------- | ------ |
| A1  | Dashboard                   | Masuk sebagai admin                                               | Ringkasan bulan ini dan status sistem       | "8 aspirasi dikirim pada Desember 2026.", backend Aktif, database Terhubung | Lolos  |
| A2  | Tambah kategori             | Tambah kategori Stopkontak                                        | Tersimpan                                   | "Kategori Stopkontak disimpan."                                             | Lolos  |
| A3  | Tambah siswa                | Tambah siswa Fajar Hidayat                                        | Tersimpan                                   | "Data Fajar Hidayat disimpan.", daftar berisi 6 siswa                       | Lolos  |
| A4  | Dashboard bertambah         | Buka dashboard setelah S4                                         | Jumlah naik satu                            | Naik dari 8 menjadi 9, Stopkontak bernilai 1                                | Lolos  |
| A5  | Semua filter digabung       | Filter tanggal, bulan, siswa, kategori, dan status, lalu refresh  | Hanya aspirasi dari S4, filter tidak hilang | 1 aspirasi, setelah refresh tetap sama                                      | Lolos  |
| A6  | Ubah ke Proses              | Pilih Proses, isi umpan balik, simpan                             | Status dan histori berubah                  | "Status diubah ke Proses.", histori bertambah                               | Lolos  |
| A7  | Catatan progres             | Tambah catatan                                                    | Masuk histori, status tetap                 | "Catatan ditambahkan.", status tetap Proses                                 | Lolos  |
| A8  | Selesai tanpa umpan balik   | Pilih Selesai, kosongkan umpan balik, simpan                      | Ditolak                                     | Browser menahan di isian umpan balik, status tetap Proses                   | Lolos  |
| A9  | Selesai                     | Isi umpan balik, simpan                                           | Status Selesai dan tidak bisa diubah lagi   | "Aspirasi sudah Selesai, jadi tidak bisa diubah lagi."                      | Lolos  |
| A10 | Hapus kategori terpakai     | Hapus kategori Stopkontak                                         | Ditolak dengan alasannya                    | "Kategori masih dipakai aspirasi, jadi tidak bisa dihapus"                  | Lolos  |
| A11 | Ganti password siswa        | Isi password baru, lalu siswa masuk dengan password lama dan baru | Hanya password baru yang berlaku            | Password lama ditolak, password baru bisa masuk                             | Lolos  |
| A12 | Hapus siswa dengan aspirasi | Hapus Fajar Hidayat                                               | Ditolak dengan alasannya                    | "Siswa punya aspirasi, jadi tidak bisa dihapus"                             | Lolos  |
| A13 | Cari siswa                  | Cari `fajar`                                                      | Hanya siswa yang cocok                      | 1 siswa, Fajar Hidayat                                                      | Lolos  |

### Ketahanan

| No  | Kasus                     | Langkah                                                      | Hasil yang diharapkan                               | Hasil sebenarnya                                                            | Status |
| --- | ------------------------- | ------------------------------------------------------------ | --------------------------------------------------- | --------------------------------------------------------------------------- | ------ |
| K1  | Klik ganda                | Klik Kirim aspirasi dua kali dengan cepat                    | Hanya satu yang tersimpan                           | 1 aspirasi tersimpan                                                        | Lolos  |
| K2  | Kode HTML di isian        | Isi lokasi dengan `<b>Aula</b>`                              | Tampil sebagai teks biasa                           | Judul bertuliskan `AC, <b>Aula</b>`                                         | Lolos  |
| K3  | Foto rusak                | Kirim dengan file `.jpg` berukuran 0 byte                    | Ditolak dengan alasannya                            | Aspirasi terkirim tanpa foto dan tanpa pesan                                | Gagal  |
| K4  | Sesi habis                | Isi form, hapus cookie, lalu kirim                           | Pesan menyebut cara melanjutkan, isian tidak hilang | "Belum login atau sesi sudah habis" tanpa cara melanjutkan, isian tetap ada | Gagal  |
| K5  | Nama panjang tanpa spasi  | Ubah nama siswa menjadi 95 huruf tanpa spasi                 | Halaman tetap selebar layar                         | Melebar di header siswa, daftar aspirasi admin, dan daftar siswa admin      | Gagal  |
| K6  | Backend mati              | Matikan backend, buka daftar, hidupkan lagi, tekan Coba lagi | Ada pesan, lalu halaman pulih                       | "Data tidak bisa dimuat" dengan menu tetap ada, lalu daftar tampil          | Lolos  |
| K7  | Tidak bergantung internet | Catat semua permintaan browser selama pengujian              | Hanya ke komputer sendiri                           | Hanya ke `localhost`                                                        | Lolos  |

### Hasil

Pengujian pertama: 31 kasus, 28 lolos dan 3 gagal. Tabel di atas berisi hasil
pengujian pertama.

Setelah diperbaiki, 31 kasus itu dijalankan ulang dari awal di database hasil
restore `database.sql`. Semuanya lolos. Kasus yang tadinya gagal:

| No  | Hasil setelah diperbaiki                                                           | Perbaikan                        |
| --- | ---------------------------------------------------------------------------------- | -------------------------------- |
| K3  | "File foto ini kosong atau rusak. Pilih foto lain."                                | [Bug 8](debugging.md#ringkasan)  |
| K4  | "Belum login atau sesi sudah habis. Masuk lagi untuk melanjutkan", isian tetap ada | [Bug 9](debugging.md#ringkasan)  |
| K5  | Semua halaman tetap selebar layar, juga saat semua kolom diisi teks terpanjang     | [Bug 10](debugging.md#ringkasan) |

#### Batas foto 8 MB

Batas foto dinaikkan dari 5 MB menjadi 8 MB setelah pengujian di atas. Kasusnya
diuji lagi di Microsoft Edge lewat port 3000, dengan `bun run start` dan
`bun run dev`:

| No  | Kasus                            | Hasil yang diharapkan    | Hasil sebenarnya                                                                 | Status |
| --- | -------------------------------- | ------------------------ | -------------------------------------------------------------------------------- | ------ |
| F1  | Kirim foto 7,5 MB lewat form     | Terkirim dan tampil      | Terkirim, tampil di detail, isi file sama dengan aslinya                         | Lolos  |
| F2  | Kirim foto tepat 8 MB lewat form | Terkirim dan tampil      | Terkirim, tampil di detail, isi file sama dengan aslinya                         | Lolos  |
| F3  | Pilih foto 8,5 MB di form        | Ditolak dengan alasannya | "Ukuran foto 8,5 MB, maksimal 8 MB. Pilih foto yang lebih kecil."                | Lolos  |
| F4  | Kirim 8 MB + 1 byte tanpa form   | Ditolak backend          | 413, "Foto maksimal 8 MB. Pilih foto yang lebih kecil", tidak ada yang tersimpan | Lolos  |

## HP sungguhan

Dicoba langsung di HP Android, bukan lewat script. Merek HP dan versi Android-nya tidak
dicatat.

| No  | Yang dicoba                                                          | Hasil    |
| --- | -------------------------------------------------------------------- | -------- |
| D1  | Login, membuka denah, mengirim laporan, dan melihat progresnya       | Berhasil |
| D2  | Memotret dari kamera                                                 | Berhasil |
| D3  | Memilih foto dari galeri                                             | Berhasil |
| D4  | Tebakan kategori dari foto. Jumlah foto dan yang benar tidak dicatat | Berhasil |
| D5  | Mengirim laporan saat server ML dimatikan                            | Berhasil |
| D6  | Pengingat laporan yang sama, "Saya juga", dan "Bukan, ini beda"      | Berhasil |
| D7  | Setelah "Saya juga", tombol kembali Android tidak membuka form lapor | Berhasil |
| D8  | Pengenalan digeser, dan tombol kembali Android di pengenalan         | Berhasil |
| D9  | Menarik ke bawah untuk memuat ulang                                  | Berhasil |
| D10 | Keyboard tidak menutupi isian dan tombol kirim                       | Berhasil |
| D11 | Tersambung lewat hotspot HP, tanpa internet                          | Berhasil |
| D12 | TalkBack, pembaca layar bawaan Android                               | Berhasil |

## Test otomatis

Semuanya dijalankan ulang pada 25 Desember 2026, sesudah putaran keenam. Yang tidak diulang
hanya axe di form lapor saat ada tebakan dan saat pengingat terbuka. Hasilnya dari
24 Desember 2026, dan form itu tidak berubah sejak itu.

| Test                  | Cakupan                                                                                                                                                                                                          | Hasil                             |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- |
| `bun test` di backend | Migrasi, seed, login web dan HP, hak akses, validasi, ruangan, dukungan, penilaian, kabar, statistik, CSV, tebakan kategori, laporan berulang, kartu siswa, panel, dan data yang tidak boleh bocor ke siswa lain | 221 lolos                         |
| Postman lewat Newman  | Semua endpoint, termasuk yang harus ditolak                                                                                                                                                                      | 91 request, 125 pemeriksaan lolos |
| `pytest` di ml        | Foto tiap kelas, PNG, WebP, foto miring, saat ragu, benda lain, foto rusak, bukan foto, dan foto terlalu besar                                                                                                   | 17 lolos                          |
| axe (WCAG A dan AA)   | Semua 18 halaman web di lebar 360 dan 1366, dialog di halaman Panel, form siswa, 9 layar aplikasi HP, dan form lapor setelah ada tebakan dan saat pengingat terbuka                                              | Tidak ada pelanggaran             |
| Build tanpa internet  | Web dan aplikasi HP di-build saat semua sambungan ke luar komputer diblokir                                                                                                                                      | Keduanya berhasil                 |

Di halaman depan, axe di Chromium menandai dua tautan putih di bagian atas karena mengira
latarnya hampir putih. Dihitung dari warna yang tampil di layar, latarnya biru tua dan
kontrasnya 10,98:1, jadi tidak dihitung sebagai pelanggaran.

axe untuk pertama kalinya dijalankan di semua halaman admin sesudah putaran kelima, dan
menemukan [Bug 32 dan 33](debugging.md#ringkasan). Area tekan di halaman siswa juga diukur:
semuanya minimal 44 x 44.

## Yang belum diuji

- Panel dengan alat sungguhan: ESP32, pembaca kartu, tombol, lampu, dan WiFi. Kartu RFID
  sungguhan juga belum pernah dibaca
- Seberapa sering tebakannya benar untuk foto yang diambil di sekolah. Di HP sungguhan
  tebakannya sudah dicoba, tapi hasilnya tidak dihitung
- Pengenalan di HP sungguhan: warna ikon status bar, kelancaran geserannya, dan ukuran
  huruf dari pengaturan HP
- iPhone, dan lebih dari satu jenis HP Android
- Browser selain Microsoft Edge dan Chromium
- Banyak pengguna atau panel bersamaan. Yang sudah diuji hanya beberapa permintaan bersamaan
  pada aspirasi yang sama
