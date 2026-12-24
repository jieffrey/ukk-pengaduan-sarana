"""Penyiapan gambar yang sama persis untuk melatih, menguji, dan menebak."""

from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

# Ukuran input MobileNetV2.
UKURAN = 224
# Kelas untuk semua yang bukan AC, lampu, meja, kursi, atau proyektor. Tidak pernah ditampilkan.
BENDA_LAIN = "benda_lain"
EKSTENSI = {".jpg", ".jpeg", ".png", ".webp"}


def siapkan_gambar(gambar: Image.Image) -> Image.Image:
    """Menegakkan foto sesuai EXIF, lalu mengubahnya ke RGB 224 x 224."""
    gambar = ImageOps.exif_transpose(gambar).convert("RGB")
    return gambar.resize((UKURAN, UKURAN), Image.Resampling.BILINEAR)


def baca_folder(folder: Path, kelas: list[str]) -> tuple[np.ndarray, np.ndarray, list[Path]]:
    """Membaca folder yang berisi satu subfolder per kelas.

    Output: gambar (jumlah, 224, 224, 3), nomor kelas yang benar, dan nama filenya.
    """
    berkas = [
        b
        for nama in kelas
        for b in sorted((folder / nama).glob("*"))
        if b.suffix.lower() in EKSTENSI
    ]
    gambar = [np.asarray(siapkan_gambar(Image.open(b)), dtype=np.float32) for b in berkas]
    return np.array(gambar), np.array([kelas.index(b.parent.name) for b in berkas]), berkas
