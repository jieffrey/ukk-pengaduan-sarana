"""Membandingkan model lama dan model baru dengan data uji yang sama.

Jalankan dari folder ml/ setelah latih.py:  python bandingkan.py
Model lamanya model/kategori-lama.keras, yang barunya model/kategori-baru.keras.
Hasilnya masuk ke hasil/perbandingan.json.
"""

import json
from pathlib import Path

from evaluasi import muat, uji, uji_benda_lain
from latih import HASIL, ML, MODEL_BARU, SIAP, tulis_json

MODEL_LAMA = ML / "model" / "kategori-lama.keras"


def ringkas(hasil: dict) -> dict:
    return {
        "akurasi": hasil["akurasi"],
        "recall": {nama: isi["recall"] for nama, isi in hasil["per_kelas"].items()},
        "jumlah": hasil["jumlah"],
        "ditampilkan": hasil["ditampilkan"],
        "ditampilkan_dan_benar": hasil["ditampilkan_dan_benar"],
    }


def nilai_model(berkas: Path) -> dict:
    model, kelas, batas_ragu = muat(berkas)
    return {
        "kelas": kelas,
        "batas_ragu": batas_ragu,
        "dipotong": ringkas(uji(model, SIAP / "uji", kelas, batas_ragu)[0]),
        "foto_utuh": ringkas(uji(model, SIAP / "foto-utuh", kelas, batas_ragu)[0]),
        "benda_lain": uji_benda_lain(model, "uji", kelas, batas_ragu)[0],
        "benda_lain_jenis_baru": uji_benda_lain(model, "uji-baru", kelas, batas_ragu)[0],
    }


def periksa_syarat(lama: dict, baru: dict) -> dict[str, bool]:
    """Empat syarat memakai model baru, ditetapkan sebelum hasilnya dilihat."""
    recall_lama, recall_baru = lama["foto_utuh"]["recall"], baru["foto_utuh"]["recall"]
    lain_lama, lain_baru = lama["benda_lain"], baru["benda_lain"]
    akurasi_lama, akurasi_baru = lama["dipotong"]["akurasi"], baru["dipotong"]["akurasi"]
    return {
        "Recall AC di foto utuh naik": recall_baru["ac"] > recall_lama["ac"],
        "Benda lain yang dapat tebakan berkurang": (
            lain_baru["dapat_tebakan"] < lain_lama["dapat_tebakan"]
        ),
        "Akurasi foto yang dipotong turun paling banyak 2 poin": (
            akurasi_baru >= akurasi_lama - 0.02
        ),
        "Recall Meja/Kursi di foto utuh paling sedikit 90%": recall_baru["meja_kursi"] >= 0.90,
    }


def main() -> None:
    lama, baru = nilai_model(MODEL_LAMA), nilai_model(MODEL_BARU)
    syarat = periksa_syarat(lama, baru)
    hasil = {
        "syarat": syarat,
        "dipakai": "baru" if all(syarat.values()) else "lama",
        "lama": lama,
        "baru": baru,
    }
    tulis_json(HASIL / "perbandingan.json", hasil)
    print(json.dumps(hasil, indent=2))


if __name__ == "__main__":
    main()
