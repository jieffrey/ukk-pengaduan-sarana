"""Penyiapan gambar yang sama persis untuk melatih, menguji, dan menebak."""

from PIL import Image, ImageOps

# Ukuran input MobileNetV2.
UKURAN = 224


def siapkan_gambar(gambar: Image.Image) -> Image.Image:
    """Menegakkan foto sesuai EXIF, lalu mengubahnya ke RGB 224 x 224."""
    gambar = ImageOps.exif_transpose(gambar).convert("RGB")
    return gambar.resize((UKURAN, UKURAN), Image.Resampling.BILINEAR)
