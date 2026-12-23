# ERD

```mermaid
erDiagram
  siswa ||--o{ input_aspirasi : mengirim
  kategori ||--o{ input_aspirasi : mengelompokkan
  input_aspirasi ||--|| aspirasi : ditindaklanjuti
  admin |o--o{ aspirasi : menangani
  aspirasi ||--|{ histori_aspirasi : mencatat
  admin |o--o{ histori_aspirasi : mengubah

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
  }
  kategori {
    int id_kategori PK
    varchar(30) ket_kategori UK
  }
  input_aspirasi {
    int id_pelaporan PK
    varchar(10) nis FK
    int id_kategori FK
    varchar(50) lokasi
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
  }
  histori_aspirasi {
    int id_histori PK
    int id_aspirasi FK
    int id_admin FK "boleh kosong"
    status_aspirasi status
    text catatan "boleh kosong"
    timestamptz dibuat_pada
  }
```

`status_aspirasi` adalah ENUM berisi `Menunggu`, `Proses`, dan `Selesai`.

## Penjelasan tabel

| Tabel              | Isi                                                                                                   |
| ------------------ | ----------------------------------------------------------------------------------------------------- |
| `admin`            | Akun petugas sarana. Password berupa hash                                                             |
| `siswa`            | Akun siswa. NIS dipakai untuk login                                                                   |
| `kategori`         | Jenis sarana, misalnya AC atau Lampu                                                                  |
| `input_aspirasi`   | Isi laporan yang ditulis siswa. Tidak berubah setelah terkirim                                        |
| `aspirasi`         | Tindak lanjut laporan: status dan umpan balik **terbaru**. Tepat satu baris untuk tiap laporan        |
| `histori_aspirasi` | Jejak **setiap** perubahan status dan catatan. Isinya hanya ditambah, ini yang jadi progres perbaikan |

Status terbaru disimpan di `aspirasi` walaupun bisa dihitung dari histori,
supaya daftar aspirasi cukup membaca satu baris per laporan.

## Perbedaan dari gambar soal

| Di soal                  | Di aplikasi                             | Alasan                                                                                                                                              |
| ------------------------ | --------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nis` bertipe angka      | `VARCHAR(10)`, hanya boleh berisi angka | NIS yang diawali nol (`0051234567`) kehilangan nol di depan kalau disimpan sebagai angka                                                            |
| `feedback` bertipe angka | `TEXT`                                  | Umpan balik berupa kalimat                                                                                                                          |
| `ket` pendek             | `VARCHAR(500)`                          | Keterangan kerusakan sering butuh lebih dari satu kalimat                                                                                           |
| `aspirasi.id_kategori`   | `aspirasi.id_pelaporan`                 | Kategori sudah ada di `input_aspirasi`. Kalau disimpan dua kali, isinya bisa berbeda. `id_pelaporan` juga menghubungkan tindak lanjut ke laporannya |
| Tidak ada tabel histori  | Tabel `histori_aspirasi`                | Soal meminta histori dan progres perbaikan, sedangkan `aspirasi` hanya menyimpan kondisi terbaru                                                    |

## Index

| Index                  | Dipakai untuk                                    |
| ---------------------- | ------------------------------------------------ |
| `idx_input_tanggal`    | Daftar terbaru, filter tanggal dan bulan         |
| `idx_input_siswa`      | Daftar milik satu siswa, diurutkan tanggal       |
| `idx_input_kategori`   | Filter kategori, diurutkan tanggal               |
| `idx_aspirasi_status`  | Filter status dan daftar Menunggu di dashboard   |
| `idx_histori_aspirasi` | Mengambil histori satu aspirasi secara berurutan |
