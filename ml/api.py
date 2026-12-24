"""Server yang menebak kategori dari foto. Yang memanggilnya hanya backend.

Jalankan dari folder ml/:  python api.py
"""

import json
from io import BytesIO
from pathlib import Path

import numpy as np
import onnxruntime as ort
import uvicorn
from fastapi import FastAPI, HTTPException, UploadFile
from PIL import Image

from gambar import BENDA_LAIN, siapkan_gambar

MODEL = Path(__file__).parent / "model"
UKURAN_MAKS = 8 * 1024 * 1024
PIKSEL_MAKS = 24_000_000

pengaturan = json.loads((MODEL / "kategori.json").read_text(encoding="utf-8"))
sesi = ort.InferenceSession(MODEL / "kategori.onnx", providers=["CPUExecutionProvider"])
nama_input = sesi.get_inputs()[0].name

# Halaman /docs bawaan FastAPI dimatikan, karena mengambil tampilannya dari internet.
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)


def buka_foto(isi: bytes) -> Image.Image:
    """Membuka foto dan mengubahnya ke ukuran input model. Gagal: 400 atau 413."""
    try:
        # Image.open baru membaca ukurannya. Isi fotonya dibaca di siapkan_gambar.
        foto = Image.open(BytesIO(isi), formats=["JPEG", "PNG", "WEBP"])
        if foto.width * foto.height <= PIKSEL_MAKS:
            return siapkan_gambar(foto)
    except Exception as galat:  # jenis error Pillow untuk file rusak bermacam-macam
        raise HTTPException(400, "Foto harus berupa JPG, PNG, atau WebP yang utuh") from galat
    raise HTTPException(413, "Foto maksimal 24 juta piksel")


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/predict")
def predict(file: UploadFile) -> dict:
    if file.size > UKURAN_MAKS:
        raise HTTPException(413, "Foto maksimal 8 MB")

    gambar = np.asarray(buka_foto(file.file.read()), dtype=np.float32)
    # Model menerima sekumpulan gambar, jadi satu foto dikirim sebagai kumpulan berisi satu.
    nilai = sesi.run(None, {nama_input: gambar[None]})[0][0]
    kelas = pengaturan["kelas"][nilai.argmax()]
    keyakinan = float(nilai.max())
    return {
        "kelas": kelas,
        "keyakinan": round(keyakinan, 4),
        "yakin": kelas != BENDA_LAIN and keyakinan >= pengaturan["batas_ragu"],
    }


if __name__ == "__main__":
    # 127.0.0.1 hanya bisa dibuka dari komputer ini, jadi HP dan laptop lain tidak bisa.
    uvicorn.run(app, host="127.0.0.1", port=8000)
