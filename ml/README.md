# ML

Server kecil yang menebak kategori kerusakan dari foto: AC, Lampu, Meja/Kursi, atau
Proyektor. Kategori hasil tebakannya langsung terpilih di form lapor, dan siswa
tetap bisa menggantinya. Kalau server ini mati atau modelnya ragu, siswa memilih
sendiri seperti biasa.

Yang memanggil server ini hanya backend. Alurnya ada di
[flowchart.md](../docs/flowchart.md), dan balasannya di [api.md](../docs/api.md#server-ml).

## Menjalankan server

Butuh [uv](https://docs.astral.sh/uv/). Python 3.12 diunduh otomatis oleh uv kalau
belum ada. Jalankan dari folder `ml/`, sekali saja dan selagi ada internet:

```
uv venv --python 3.12
uv pip install -r requirements.txt
```

Setelah itu, setiap kali mau dipakai:

```
.venv/Scripts/python api.py
```

Server jalan di `http://127.0.0.1:8000` dan tidak butuh internet. Untuk memastikan,
buka <http://127.0.0.1:8000/health>. Server hanya bisa dibuka dari laptop yang sama.

Test-nya dijalankan dengan `.venv/Scripts/python -m pytest`.

## Isi folder

| File                 | Fungsi                                                               |
| -------------------- | -------------------------------------------------------------------- |
| `api.py`             | Server yang menerima foto dan membalas tebakannya                    |
| `gambar.py`          | Mengubah foto ke 224 x 224, dipakai saat melatih dan saat menebak    |
| `siapkan_dataset.py` | Menyusun gambar latih, validasi, dan uji                             |
| `latih.py`           | Melatih model dan memilih batas ragu                                 |
| `bandingkan.py`      | Menguji model lama dan model baru dengan data uji yang sama          |
| `evaluasi.py`        | Menguji model yang dipakai server dengan data uji                    |
| `ekspor.py`          | Mengubah model ke ONNX, supaya server tidak butuh TensorFlow         |
| `ukur_waktu.py`      | Mengukur lama satu tebakan                                           |
| `model/`             | Model yang dipakai server, beserta nama kelas dan batas ragunya      |
| `hasil/`             | Semua angka dan gambar hasil. Angka di dokumen ini diambil dari sini |

Gambar dataset tidak ikut di repo. File yang namanya berakhiran `-baru` berasal dari
[percobaan kelas kelima](#percobaan-kelas-kelima), yang modelnya tidak dipakai server.

## Asal data

| Dataset                                                                                                     | Dipakai untuk                        | Pembuat                      | Lisensi                                                   |
| ----------------------------------------------------------------------------------------------------------- | ------------------------------------ | ---------------------------- | --------------------------------------------------------- |
| [E-Waste Dataset, versi 44](https://universe.roboflow.com/electronic-waste-detection/e-waste-dataset-r0ojc) | Proyektor, Lampu, AC, dan benda lain | `electronic-waste-detection` | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Merged dataset, versi 8](https://universe.roboflow.com/may-thin-zar-soe-jkkaq/merged-dataset-5sak8)        | AC                                   | `may-thin-zar-soe-jkkaq`     | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| [Furniture Image Dataset](https://www.kaggle.com/datasets/udaysankarmukherjee/furniture-image-dataset)      | Meja/Kursi                           | `udaysankarmukherjee`        | Apache 2.0                                                |

Gambar dari ketiganya diubah: dipotong ke bendanya, dibersihkan dari bintik dan
pinggiran hitam, lalu dikecilkan ke 224 x 224. Contohnya ada di `hasil/` dan
`tests/gambar/`.

Lisensi Furniture Image Dataset mengikuti keterangan di Kaggle. Halamannya tidak
menyebut dari mana foto-fotonya berasal, jadi izin dari pemilik foto aslinya tidak
bisa dipastikan.

Bobot awal MobileNetV2 berasal dari Keras dan sudah dilatih dengan ImageNet.

## Cara data disiapkan

Bagian ini tentang data untuk model yang dipakai server. Jumlahnya ada di
`hasil/dataset.json`.

1. Benda dipotong dari fotonya dengan pinggiran 15%. Potongannya persegi supaya lampu
   tabung tidak jadi gepeng, dan satu foto hanya dipakai untuk satu potongan. Kotak
   yang lebih kecil dari 75 piksel dilewati.
2. Pinggiran hitam dari Roboflow dibuang. Kalau dibiarkan, model bisa belajar bahwa
   gambar yang ada hitamnya pasti bukan kursi.
3. Sebagian foto, terutama AC, sudah digandakan oleh pembuat datasetnya. Dari tiap foto
   asal diambil satu salinan, yang berwarna dan paling tajam.
4. Gambar kembar dibuang sampai tersisa satu. Kalau tidak, gambar yang sama bisa
   masuk ke data latih dan data uji, dan nilainya jadi terlalu bagus. Folder kursi
   dan meja masing-masing berisi 3.000 file, tapi yang isinya berbeda hanya 140 dan
   138.
5. Tiap sumber dibagi 70% latih, 15% validasi, dan 15% uji.

| Kelas      | Latih | Validasi | Uji | Total | Sumber                                       |
| ---------- | ----- | -------- | --- | ----- | -------------------------------------------- |
| AC         | 184   | 39       | 40  | 263   | 165 AC kaset, 65 dari E-Waste, 33 AC dinding |
| Lampu      | 151   | 32       | 32  | 215   | 188 lampu tabung, 27 lampu hemat energi      |
| Meja/Kursi | 172   | 36       | 37  | 245   | 127 meja, 118 kursi                          |
| Proyektor  | 159   | 34       | 34  | 227   | Semuanya dari E-Waste                        |

Ada juga 67 foto benda lain, seperti monitor, kipas, dan router: 33 untuk validasi dan
34 untuk uji. Foto ini tidak dipakai melatih.

Belakangan ketahuan 13 foto latih dan validasi, 11 AC dan 2 proyektor, mirip dengan foto
uji. Fotonya sama, tapi diunggah dengan zoom atau ketajaman yang berbeda, jadi baru
terlihat kembar setelah dipotong. Karena itu, nilai model ini di foto yang dipotong bisa
sedikit terlalu bagus.

## Cara melatih

Letakkan ketiga dataset di `dataset/unduhan/` dengan nama folder `e-waste-lengkap`,
`ac`, dan `furniture`, lalu jalankan berurutan:

```
uv pip install -r requirements-latih.txt
.venv/Scripts/python siapkan_dataset.py
.venv/Scripts/python latih.py
.venv/Scripts/python bandingkan.py
```

Hasil latihannya `model/kategori-baru.keras`, jadi model yang dipakai server tidak
tertimpa. `bandingkan.py` butuh model lama di `model/kategori-lama.keras`. File itu hanya
ada di laptop yang melatihnya, karena file `.keras` tidak ikut di repo.

Kalau semua syaratnya terpenuhi, ganti nama `kategori-baru.keras` dan `kategori-baru.json`
menjadi `kategori.keras` dan `kategori.json`, lalu jalankan `evaluasi.py` dan `ekspor.py`.

Script-nya sekarang menyiapkan data dengan lima kelas. Script yang membuat model yang
dipakai server ada di commit `bd4c6d6`.

Latihan pertama butuh internet untuk mengunduh bobot awal. Di laptop dengan
prosesor i5-11400H, tanpa kartu grafis, latihan model yang dipakai server selesai dalam
8,3 menit.

Modelnya MobileNetV2, yang sudah bisa mengenali bentuk umum dari ImageNet. Latihannya
dua tahap:

1. Hanya lapisan terakhir yang dilatih, yaitu yang memilih kelasnya.
2. Lapisan atas MobileNetV2 ikut dilatih, dengan perubahan yang seratus kali lebih
   kecil.

Kelas yang gambarnya sedikit diberi bobot lebih besar. Tiap tahap paling lama
30 epoch, dan berhenti lebih awal kalau hasil di data validasi tidak membaik selama tiga
epoch.

### Batas ragu

Tebakan hanya ditampilkan kalau keyakinan model paling sedikit **0,94**. Nilai itu
adalah yang terkecil yang membuat tebakan yang ditampilkan paling sedikit 95% benar di
data validasi. Foto benda lain ikut dihitung, dan tebakan apa pun untuk foto itu
dianggap salah.

## Hasil

Diuji dengan 143 gambar yang tidak dipakai melatih maupun memilih batas ragu.
Akurasinya 98,6%.

| Kelas      | Gambar uji | Precision | Recall | F1    |
| ---------- | ---------- | --------- | ------ | ----- |
| AC         | 40         | 100%      | 97,5%  | 98,7% |
| Lampu      | 32         | 97,0%     | 100%   | 98,5% |
| Meja/Kursi | 37         | 100%      | 100%   | 100%  |
| Proyektor  | 34         | 97,1%     | 97,1%  | 97,1% |

Precision menjawab "kalau ditebak AC, seberapa sering benar?", sedangkan recall
menjawab "dari semua foto AC, berapa yang dikenali?".

![Confusion matrix](hasil/confusion-matrix.png)

Dari 143 gambar itu, 136 melewati batas ragu dan semuanya benar.

### Foto yang tidak dipotong

Gambar uji di atas sudah dipotong ke bendanya, sedangkan foto siswa tidak. Karena itu
foto yang sama diuji lagi dalam keadaan utuh. Foto meja dan kursi memang tidak
dipotong, jadi gambarnya tidak berubah.

| Kelas      | Recall, dipotong | Recall, foto utuh |
| ---------- | ---------------- | ----------------- |
| AC         | 97,5%            | 75,0%             |
| Lampu      | 100%             | 96,9%             |
| Meja/Kursi | 100%             | 100%              |
| Proyektor  | 97,1%            | 94,1%             |

Akurasinya turun menjadi 90,9%. Yang melewati batas ragu 125 gambar, dan 119 di
antaranya benar.

### Lama satu tebakan

Diukur 30 kali di laptop yang sama, dari foto dikirim ke server sampai jawabannya
diterima. Yang ditulis nilai tengahnya.

| Foto                                            | Lama   |
| ----------------------------------------------- | ------ |
| 1600 x 1200, ukuran yang dikirim aplikasi HP    | 26 ms  |
| 4000 x 3000, foto kamera yang dikirim lewat web | 127 ms |

## Yang sering salah

![Gambar yang salah ditebak](hasil/salah-tebak.png)

- **AC yang jauh, di ruangan yang ada mejanya.** Dari 10 foto AC utuh yang salah, 9
  ditebak Meja/Kursi. Di kebanyakan foto itu, sofa, meja, atau tempat tidurnya lebih
  besar daripada AC-nya.
- **Kotak elektronik ditebak Proyektor.** Contohnya monitor, router, dan isi komputer.
- **Benda yang menempel di dinding atau plafon ditebak AC.** Contohnya TV dan detektor
  asap.
- **Benda yang tertutup atau tidak menunjukkan ciri khasnya.** Satu AC tertutup lampu
  gantung, dan satu proyektor tidak kelihatan lensanya.

## Percobaan kelas kelima

Model yang dipakai server hanya mengenal empat kelas, jadi foto kipas pun harus dijawab
dengan salah satunya. Batas ragu menahan sebagian, tapi model sering tetap yakin. Untuk
mengatasinya dicoba model kedua dengan dua perubahan:

- **Kelas kelima, `benda_lain`.** Model bisa menjawab "bukan keempatnya". Kalau jawabannya
  itu, server membalas `yakin: false`, jadi siswa memilih sendiri.
- **Foto utuh ikut dilatih.** Tiap foto AC, lampu, dan proyektor dipakai dalam dua bentuk:
  dipotong ke bendanya, dan utuh seperti foto siswa. Bentuk utuhnya dilewati kalau
  bendanya kurang dari 40 piksel di gambar 224 x 224.

| Kelas      | Latih | Latih, foto utuh | Validasi | Validasi, foto utuh | Uji |
| ---------- | ----- | ---------------- | -------- | ------------------- | --- |
| AC         | 175   | 150              | 37       | 29                  | 40  |
| Lampu      | 151   | 143              | 32       | 31                  | 32  |
| Meja/Kursi | 172   | 0                | 36       | 0                   | 37  |
| Proyektor  | 158   | 155              | 33       | 33                  | 34  |
| Benda lain | 250   | 0                | 83       | 0                   | 34  |

Benda lain diambil dari E-Waste, dan dari foto lemari, kulkas, dan TV di Furniture Image
Dataset. Tiga jenis benda, yaitu microwave, switch jaringan, dan telepon, tidak pernah
dilatih. Ada 30 fotonya, untuk melihat apakah model mengenali benda yang belum pernah
dilihatnya sebagai benda lain. Data ujinya sama persis dengan data uji model pertama, dan
13 foto yang mirip dengannya dibuang dari data latih dan validasi.

### Hasil perbandingan

Syarat memakai model baru ditetapkan sebelum hasilnya dilihat, dan semuanya harus
terpenuhi:

| Syarat                                                | Lama       | Baru      | Terpenuhi |
| ----------------------------------------------------- | ---------- | --------- | --------- |
| Recall AC di foto utuh naik                           | 75,0%      | 80,0%     | Ya        |
| Benda lain yang dapat tebakan berkurang               | 14 dari 34 | 1 dari 34 | Ya        |
| Akurasi foto yang dipotong turun paling banyak 2 poin | 98,6%      | 96,5%     | **Tidak** |
| Recall Meja/Kursi di foto utuh paling sedikit 90%     | 100%       | 97,3%     | Ya        |

**Model lama tetap dipakai**, karena akurasi foto yang dipotong turun 2,1 poin. Model lama
benar di 141 dari 143 foto, model baru di 138. Syaratnya baru terpenuhi kalau benar di 139.

Angka lainnya, dari `hasil/perbandingan.json`:

| Yang diukur                                            | Lama         | Baru         |
| ------------------------------------------------------ | ------------ | ------------ |
| Akurasi foto utuh                                      | 90,9%        | 92,3%        |
| Tebakan yang ditampilkan dan benar, foto yang dipotong | 136 dari 136 | 138 dari 140 |
| Tebakan yang ditampilkan dan benar, foto utuh          | 119 dari 125 | 132 dari 136 |
| Benda jenis baru yang dapat tebakan                    | 23 dari 30   | 5 dari 30    |
| Batas ragu                                             | 0,94         | 0            |

Batas ragu model baru 0, karena di data validasi tebakannya sudah lebih dari 95% benar
tanpa batas. Yang menahan tebakan hanya kelas benda lain.

Data uji ini sudah pernah dilihat sekali waktu menilai model pertama, dan kelemahan yang
terlihat di situ jadi alasan percobaan ini. Model baru hanya disetel dengan data validasi,
lalu dijalankan di data uji satu kali. Percobaan berikutnya sebaiknya dinilai dengan foto
baru, misalnya foto dari sekolah.

## Kelemahan

- **Belum diuji dengan foto dari sekolah.** Data uji berasal dari sumber yang sama
  dengan data latih, jadi hasilnya di foto sekolah bisa lebih rendah.
- Fotonya kurang beragam. Banyak AC kaset difoto di gedung yang sama, dan meja kursinya
  kebanyakan foto produk rumah dan kantor, bukan bangku sekolah.
- Benda lain masih sering dapat tebakan: 14 dari 34 foto uji, dan 23 dari 30 foto
  microwave, switch jaringan, dan telepon. Model hanya mengenal empat kelas, jadi tidak
  bisa menjawab "bukan keempatnya".
- AC di foto yang tidak dipotong sering salah ditebak. Dari 40 foto, 30 yang dikenali.
- Model mengenali bendanya, bukan kerusakannya.
- Foto di atas 24 juta piksel tidak ditebak. Ini hanya bisa terjadi di web, karena
  aplikasi HP mengecilkan fotonya dulu.

Yang paling membantu berikutnya adalah foto dari sekolah. Simpan di
`dataset/foto-sekolah/<kelas>/`, lalu jalankan `evaluasi.py`. Hasilnya ditulis terpisah
ke `hasil/foto-sekolah.json`, dan fotonya tidak dipakai melatih.
