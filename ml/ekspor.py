"""Mengubah model Keras menjadi ONNX, supaya server tidak butuh TensorFlow.

Jalankan dari folder ml/ setelah evaluasi.py:  python ekspor.py
File model/kategori.onnx hanya ditulis kalau tebakannya sama dengan model Keras di semua data uji.
"""

import json

import keras
import numpy as np
import onnxruntime as ort

from evaluasi import MODEL
from gambar import baca_folder
from latih import HASIL, SIAP, tulis_json

SELISIH_TERBESAR = 0.01


def main() -> None:
    kelas = json.loads(MODEL.with_suffix(".json").read_text(encoding="utf-8"))["kelas"]
    model = keras.models.load_model(MODEL)
    gambar, _, _ = baca_folder(SIAP / "uji", kelas)
    nilai_keras = model.predict(gambar, verbose=0)

    sementara = MODEL.with_suffix(".sementara.onnx")
    model.export(sementara, format="onnx", verbose=False)
    sesi = ort.InferenceSession(sementara, providers=["CPUExecutionProvider"])
    nama_input = sesi.get_inputs()[0].name
    # Satu per satu, sama seperti saat server menerima foto.
    nilai_onnx = np.concatenate([sesi.run(None, {nama_input: g[None]})[0] for g in gambar])

    beda_tebakan = int((nilai_keras.argmax(axis=1) != nilai_onnx.argmax(axis=1)).sum())
    selisih = float(np.abs(nilai_keras - nilai_onnx).max())
    print(f"{len(gambar)} gambar, {beda_tebakan} tebakan berbeda, selisih terbesar {selisih:.6f}")

    del sesi  # filenya masih dipegang ONNX Runtime
    if beda_tebakan or selisih >= SELISIH_TERBESAR:
        sementara.unlink()
        raise SystemExit("Hasil ONNX tidak sama dengan Keras, jadi filenya tidak ditulis.")
    sementara.replace(MODEL.with_suffix(".onnx"))
    tulis_json(
        HASIL / "ekspor.json",
        {
            "gambar_dibandingkan": len(gambar),
            "tebakan_berbeda": beda_tebakan,
            "selisih_nilai_terbesar": round(selisih, 6),
            "ukuran_mb": round(MODEL.with_suffix(".onnx").stat().st_size / 1e6, 1),
        },
    )


if __name__ == "__main__":
    main()
