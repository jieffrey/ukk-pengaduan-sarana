"""Melatih model yang menebak kategori dari foto.

Jalankan dari folder ml/ setelah siapkan_dataset.py:  python latih.py
Model terbaik disimpan ke model/kategori-baru.keras, nama kelas dan batas ragu ke
model/kategori-baru.json, dan angka tiap epoch ke hasil/latihan-baru.json.
"""

import json
import time
from pathlib import Path

import keras
import numpy as np
from keras import layers

from gambar import BENDA_LAIN, UKURAN, baca_folder

ML = Path(__file__).parent
SIAP = ML / "dataset" / "siap"
HASIL = ML / "hasil"
# Tidak langsung menggantikan model yang dipakai server. Dibandingkan dulu lewat bandingkan.py.
MODEL_BARU = ML / "model" / "kategori-baru.keras"

SEED = 42
UKURAN_BATCH = 32
MAKS_EPOCH = 30
# Latihan berhenti kalau loss validasi tidak membaik selama sekian epoch.
SABAR = 3

LAJU_KEPALA = 1e-3
# Seratus kali lebih kecil, supaya yang sudah dipelajari dari ImageNet hanya bergeser sedikit.
LAJU_LAPISAN_ATAS = 1e-5
# Awal bagian terakhir MobileNetV2. Bagian sebelumnya mengenali garis dan tekstur, jadi dibiarkan.
LAPISAN_ATAS = "block_13_expand"

# Dari semua tebakan yang ditampilkan, paling sedikit sekian yang harus benar.
TARGET_BENAR = 0.95


def baca_data(bagian: str, acak: bool):
    """Gambar dan nomor kelasnya, 32 sekaligus. Nomor kelas mengikuti urutan nama folder."""
    return keras.utils.image_dataset_from_directory(
        SIAP / bagian,
        image_size=(UKURAN, UKURAN),
        batch_size=UKURAN_BATCH,
        shuffle=acak,
        seed=SEED,
    )


def buat_model(jumlah_kelas: int) -> tuple[keras.Model, keras.Model]:
    """MobileNetV2 dari ImageNet dengan kepala baru. Output: model lengkap dan bagian dasarnya."""
    dasar = keras.applications.MobileNetV2(
        input_shape=(UKURAN, UKURAN, 3), include_top=False, weights="imagenet", pooling="avg"
    )
    dasar.trainable = False

    masukan = keras.Input((UKURAN, UKURAN, 3))
    # MobileNetV2 dilatih dengan piksel -1 sampai 1, sedangkan foto bernilai 0 sampai 255.
    x = layers.Rescaling(1 / 127.5, offset=-1)(masukan)
    x = dasar(x, training=False)
    x = layers.Dropout(0.2)(x)
    keluaran = layers.Dense(jumlah_kelas, activation="softmax")(x)
    return keras.Model(masukan, keluaran), dasar


def buka_lapisan_atas(dasar: keras.Model) -> None:
    """Membuat lapisan atas MobileNetV2 ikut dilatih, kecuali BatchNormalization.

    BatchNormalization dibiarkan karena rata-rata dari 32 gambar terlalu berubah-ubah.
    """
    dasar.trainable = True
    awal = dasar.layers.index(dasar.get_layer(LAPISAN_ATAS))
    for nomor, lapisan in enumerate(dasar.layers):
        lapisan.trainable = nomor >= awal and not isinstance(lapisan, layers.BatchNormalization)


def latih(model, laju: float, data_latih, data_validasi, bobot: dict, loss_terbaik=None) -> dict:
    """Satu tahap latihan. Model disimpan tiap kali loss validasinya lebih kecil dari yang terbaik."""
    model.compile(
        optimizer=keras.optimizers.Adam(laju),
        loss="sparse_categorical_crossentropy",
        metrics=["accuracy"],
    )
    riwayat = model.fit(
        data_latih,
        validation_data=data_validasi,
        epochs=MAKS_EPOCH,
        class_weight=bobot,
        callbacks=[
            keras.callbacks.ModelCheckpoint(
                MODEL_BARU, save_best_only=True, initial_value_threshold=loss_terbaik
            ),
            keras.callbacks.EarlyStopping(patience=SABAR, restore_best_weights=True),
        ],
        verbose=2,
    )
    return {nama: [round(n, 4) for n in nilai] for nama, nilai in riwayat.history.items()}


def yang_ditampilkan(nilai: np.ndarray, kelas: list[str], batas_ragu: float) -> np.ndarray:
    """True untuk gambar yang tebakannya ditampilkan ke siswa. Aturannya sama dengan server."""
    tebakan = np.array(kelas)[nilai.argmax(axis=1)]
    return (tebakan != BENDA_LAIN) & (nilai.max(axis=1) >= batas_ragu)


def pilih_batas_ragu(nilai: np.ndarray, benar: np.ndarray, kelas: list[str]) -> float:
    """Nilai terkecil yang membuat tebakan yang ditampilkan paling sedikit 95% benar."""
    for batas in np.arange(0, 1, 0.01):
        ditampilkan = yang_ditampilkan(nilai, kelas, batas)
        if ditampilkan.any() and benar[ditampilkan].mean() >= TARGET_BENAR:
            return round(float(batas), 2)
    raise SystemExit("Tidak ada batas yang membuat tebakannya 95% benar.")


def main() -> None:
    keras.utils.set_random_seed(SEED)
    MODEL_BARU.parent.mkdir(exist_ok=True)

    data_latih = baca_data("latih", acak=True)
    data_validasi = baca_data("validasi", acak=False)
    kelas = data_latih.class_names

    # Kelas yang gambarnya sedikit diberi bobot lebih besar, supaya tidak kalah oleh yang banyak.
    jumlah = [len(list((SIAP / "latih" / nama).iterdir())) for nama in kelas]
    bobot = {nomor: sum(jumlah) / (len(kelas) * n) for nomor, n in enumerate(jumlah)}

    # Tiap epoch gambarnya sedikit berbeda, supaya model tidak menghafal.
    augmentasi = keras.Sequential(
        [
            layers.RandomFlip("horizontal"),
            layers.RandomRotation(0.05),  # paling jauh 18 derajat
            layers.RandomZoom(0.15),
            layers.RandomBrightness(0.2),
        ]
    )
    data_latih = data_latih.map(lambda x, y: (augmentasi(x, training=True), y)).prefetch(2)

    mulai = time.time()
    model, dasar = buat_model(len(kelas))
    tahap_1 = latih(model, LAJU_KEPALA, data_latih, data_validasi, bobot)
    buka_lapisan_atas(dasar)
    tahap_2 = latih(
        model, LAJU_LAPISAN_ATAS, data_latih, data_validasi, bobot, min(tahap_1["val_loss"])
    )
    menit = round((time.time() - mulai) / 60, 1)

    # Batas ragu dipilih dari data validasi dengan model yang tersimpan, bukan yang terakhir.
    model = keras.models.load_model(MODEL_BARU)
    gambar, jawaban, _ = baca_folder(SIAP / "validasi", kelas)
    nilai = model.predict(gambar, verbose=0)
    benar = nilai.argmax(axis=1) == jawaban
    batas_ragu = pilih_batas_ragu(nilai, benar, kelas)

    tulis_json(MODEL_BARU.with_suffix(".json"), {"kelas": kelas, "batas_ragu": batas_ragu})
    tulis_json(
        HASIL / "latihan-baru.json",
        {
            "seed": SEED,
            "menit": menit,
            "bobot_kelas": {nama: round(bobot[i], 3) for i, nama in enumerate(kelas)},
            "tahap_1_kepala": tahap_1,
            "tahap_2_lapisan_atas": tahap_2,
            "akurasi_validasi": round(float(benar.mean()), 4),
            "batas_ragu": batas_ragu,
        },
    )


def tulis_json(berkas: Path, isi: dict) -> None:
    teks = json.dumps(isi, indent=2, ensure_ascii=False)
    berkas.write_text(teks + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    main()
