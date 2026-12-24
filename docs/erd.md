# ERD

```mermaid
erDiagram
  siswa ||--o{ input_aspirasi : mengirim
  kategori ||--o{ input_aspirasi : mengelompokkan
  gedung ||--o{ ruangan : berisi
  ruangan |o--o{ input_aspirasi : "tempat kerusakan"
  input_aspirasi ||--|| aspirasi : ditindaklanjuti
  admin |o--o{ aspirasi : menangani
  aspirasi ||--|{ histori_aspirasi : mencatat
  admin |o--o{ histori_aspirasi : mengubah
  aspirasi ||--o{ dukungan : didukung
  siswa ||--o{ dukungan : "saya juga"

  admin {
    int id_admin PK
    varchar(50) username UK
    varchar(100) nama
    varchar(255) password
  }
  siswa {
    varchar(10) nis PK
    varchar(100) nama
    varchar(10) kelas
    varchar(255) password
    timestamptz kabar_dibaca_pada
  }
  kategori {
    int id_kategori PK
    varchar(30) ket_kategori UK
  }
  gedung {
    int id_gedung PK
    varchar(30) nama UK
  }
  ruangan {
    int id_ruangan PK
    int id_gedung FK
    smallint lantai "1 sampai 10"
    sisi_ruangan sisi
    smallint urutan
    varchar(30) nama "kosong untuk lorong"
    varchar(10) label "kosong untuk lorong"
    boolean datar
  }
  input_aspirasi {
    int id_pelaporan PK
    varchar(10) nis FK
    int id_kategori FK
    int id_ruangan FK "kosong di aspirasi lama"
    varchar(100) lokasi
    varchar(500) ket
    varchar(255) foto "boleh kosong"
    timestamptz dibuat_pada
  }
  aspirasi {
    int id_aspirasi PK
    int id_pelaporan FK, UK
    int id_admin FK "boleh kosong"
    status_aspirasi status
    text feedback "boleh kosong"
    timestamptz diperbarui_pada
    timestamptz dinilai_beres_pada "boleh kosong"
  }
  histori_aspirasi {
    int id_histori PK
    int id_aspirasi FK
    int id_admin FK "kosong kalau dari siswa"
    status_aspirasi status
    text catatan "boleh kosong"
    timestamptz dibuat_pada
  }
  dukungan {
    int id_aspirasi PK, FK
    varchar(10) nis PK, FK
    timestamptz dibuat_pada
  }
```

`status_aspirasi` adalah ENUM berisi `Menunggu`, `Proses`, dan `Selesai`.
`sisi_ruangan` adalah ENUM berisi `atas`, `kanan`, `bawah`, `kiri`, `tengah`, dan
`luar`.

## Penjelasan tabel

| Tabel              | Isi                                                                                                                |
| ------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `admin`            | Akun petugas sarana. Password berupa hash                                                                          |
| `siswa`            | Akun siswa. NIS dipakai untuk login. `kabar_dibaca_pada` menandai kabar mana yang sudah dibaca                     |
| `kategori`         | Jenis sarana, misalnya AC atau Lampu                                                                               |
| `gedung`           | Gedung di sekolah                                                                                                  |
| `ruangan`          | Satu petak di denah. `sisi` dan `urutan` menentukan letaknya. Petak tanpa nama adalah lorong                       |
| `input_aspirasi`   | Isi laporan yang ditulis siswa. Tidak berubah setelah terkirim                                                     |
| `aspirasi`         | Tindak lanjut laporan: status, umpan balik **terbaru**, dan penilaian siswa. Tepat satu baris untuk tiap laporan   |
| `histori_aspirasi` | Jejak **setiap** perubahan status dan catatan. Isinya hanya ditambah, ini yang jadi progres perbaikan dan kabar    |
| `dukungan`         | Siswa yang menekan "Saya juga". Primary key gabungan, jadi satu siswa hanya bisa mendukung satu aspirasi satu kali |

Status terbaru disimpan di `aspirasi` walaupun bisa dihitung dari histori,
supaya daftar aspirasi cukup membaca satu baris per laporan.

`lokasi` disimpan sebagai teks walaupun sudah ada `id_ruangan`, supaya laporan
lama tidak berubah kalau nama ruangan diganti.

Kabar tidak punya tabel sendiri. Isinya sama dengan `histori_aspirasi`, jadi
cukup dibaca dari sana.

Di database ada satu tabel lagi yang tidak digambar, yaitu `migrasi`. Isinya nama
file di `backend/src/db/migrations/` yang sudah dijalankan dan waktunya, supaya file
yang sama tidak dijalankan dua kali. Tabel ini tidak berhubungan dengan tabel lain.

## Letak ruangan di denah

Denah tidak menyimpan koordinat. Tiap ruangan hanya mencatat gedung, lantai,
sisi, dan urutannya di sisi itu, lalu bentuknya dihitung saat digambar.

| Sisi     | Urutan 1 dimulai dari | Catatan                                              |
| -------- | --------------------- | ---------------------------------------------------- |
| `atas`   | Kiri                  | Baris belakang                                       |
| `bawah`  | Kiri                  | Baris depan                                          |
| `kiri`   | Belakang              |                                                      |
| `kanan`  | Belakang              |                                                      |
| `tengah` |                       | Satu saja, di lantai 1. Contoh lapangan              |
| `luar`   | Belakang              | Di luar gedung, di lantai 1. Contoh musholla, parkir |

`datar` bernilai true untuk tempat terbuka yang digambar rata dengan tanah.

## Perbedaan dari gambar soal

| Di soal                  | Di aplikasi                                           | Alasan                                                                                                                                              |
| ------------------------ | ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nis` bertipe angka      | `VARCHAR(10)`, hanya boleh berisi angka               | NIS yang diawali nol (`0051234567`) kehilangan nol di depan kalau disimpan sebagai angka                                                            |
| `feedback` bertipe angka | `TEXT`                                                | Umpan balik berupa kalimat                                                                                                                          |
| `ket` pendek             | `VARCHAR(500)`                                        | Keterangan kerusakan sering butuh lebih dari satu kalimat                                                                                           |
| `aspirasi.id_kategori`   | `aspirasi.id_pelaporan`                               | Kategori sudah ada di `input_aspirasi`. Kalau disimpan dua kali, isinya bisa berbeda. `id_pelaporan` juga menghubungkan tindak lanjut ke laporannya |
| Tidak ada tabel histori  | Tabel `histori_aspirasi`                              | Soal meminta histori dan progres perbaikan, sedangkan `aspirasi` hanya menyimpan kondisi terbaru                                                    |
| `lokasi` diketik bebas   | Tabel `gedung` dan `ruangan`, `lokasi` ditulis server | Nama tempat yang diketik bebas bisa berbeda-beda untuk ruangan yang sama, jadi tidak bisa dihitung atau ditampilkan di denah                        |
| Tidak ada dukungan       | Tabel `dukungan`                                      | Kerusakan yang sama tidak perlu dilaporkan berkali-kali, dan petugas tahu mana yang paling banyak dialami                                           |

## Index

| Index                  | Dibuat untuk                                           |
| ---------------------- | ------------------------------------------------------ |
| `idx_input_tanggal`    | Daftar terbaru, filter tanggal dan bulan               |
| `idx_input_siswa`      | Daftar milik satu siswa, diurutkan tanggal             |
| `idx_input_kategori`   | Filter kategori, diurutkan tanggal                     |
| `idx_input_ruangan`    | Filter ruangan dan menghitung keadaan ruangan di denah |
| `idx_aspirasi_status`  | Filter status dan jumlah Menunggu di dashboard         |
| `idx_histori_aspirasi` | Mengambil histori satu aspirasi secara berurutan       |
| `idx_dukungan_siswa`   | Mencari aspirasi yang didukung satu siswa              |

Tidak semua query jadi lebih cepat dengan index. Hasil pengukurannya ada di
[performa.md](performa.md).

## Aturan yang dijaga database

Selain ENUM, primary key, dan foreign key, database menolak data yang melanggar
aturan ini, walaupun kodenya salah:

| Tabel      | Aturan                                                              |
| ---------- | ------------------------------------------------------------------- |
| `siswa`    | `nis` hanya berisi angka                                            |
| `ruangan`  | `lantai` 1 sampai 10, dan `urutan` mulai dari 1                     |
| `ruangan`  | `nama` dan `label` terisi dua-duanya, atau kosong dua-duanya        |
| `ruangan`  | `nama` tidak dobel dalam satu gedung                                |
| `ruangan`  | Tidak ada dua ruangan di gedung, lantai, sisi, dan urutan yang sama |
| `aspirasi` | `dinilai_beres_pada` hanya bisa terisi kalau statusnya `Selesai`    |

Aturan urutan ruangan diperiksa di akhir transaksi (`DEFERRABLE INITIALLY DEFERRED`),
karena menggeser ruangan membuat dua ruangan sempat memakai urutan yang sama.

Kalau satu baris `input_aspirasi` dihapus lewat SQL, tindak lanjut, histori, dan
dukungannya ikut terhapus (`ON DELETE CASCADE`). Di aplikasi tidak ada tombol untuk
menghapus laporan.
