"""Mengukur lama satu tebakan lewat server, dari foto dikirim sampai jawabannya diterima.

Jalankan dari folder ml/ saat api.py sedang jalan:  python ukur_waktu.py
Hasilnya masuk ke hasil/waktu.json, dalam milidetik.
"""

import json
import time
from io import BytesIO
from pathlib import Path
from statistics import median

import httpx
import numpy as np
from PIL import Image

ML = Path(__file__).parent
ALAMAT = "http://127.0.0.1:8000/predict"
ULANG = 30
# Yang pertama ukuran foto dari aplikasi HP, karena fotonya dikecilkan dulu sebelum dikirim.
UKURAN_FOTO = [(1600, 1200), (4000, 3000)]


def buat_foto(lebar: int, tinggi: int) -> bytes:
    """Foto contoh yang diperbesar dan diberi bintik, supaya ukuran filenya seperti foto kamera."""
    foto = Image.open(ML / "tests" / "gambar" / "proyektor.jpg").resize((lebar, tinggi))
    bintik = np.random.default_rng(42).normal(0, 8, (tinggi, lebar, 1))
    piksel = (np.asarray(foto) + bintik).clip(0, 255).astype(np.uint8)
    isi = BytesIO()
    Image.fromarray(piksel).save(isi, "JPEG", quality=90)
    return isi.getvalue()


def main() -> None:
    hasil = {}
    with httpx.Client() as klien:
        for lebar, tinggi in UKURAN_FOTO:
            foto = buat_foto(lebar, tinggi)
            lama = []
            for _ in range(ULANG):
                mulai = time.perf_counter()
                klien.post(ALAMAT, files={"file": foto}).raise_for_status()
                lama.append((time.perf_counter() - mulai) * 1000)
            hasil[f"{lebar}x{tinggi}"] = {
                "ukuran_file_mb": round(len(foto) / 1e6, 1),
                "nilai_tengah": round(median(lama), 1),
                "paling_lama": round(max(lama), 1),
            }

    teks = json.dumps({"diulang": ULANG, "foto": hasil}, indent=2)
    (ML / "hasil" / "waktu.json").write_text(teks + "\n", encoding="utf-8", newline="\n")
    print(teks)


if __name__ == "__main__":
    main()
