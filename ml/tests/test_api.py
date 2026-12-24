"""Jalankan dari folder ml/:  python -m pytest"""

from io import BytesIO
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from PIL import Image

from api import UKURAN_MAKS, app, pengaturan

GAMBAR = Path(__file__).parent / "gambar"
klien = TestClient(app)


def kirim(isi: bytes):
    return klien.post("/predict", files={"file": ("foto.jpg", isi)})


def simpan(gambar: Image.Image, jenis: str, **pilihan) -> bytes:
    berkas = BytesIO()
    gambar.save(berkas, jenis, **pilihan)
    return berkas.getvalue()


def test_health():
    assert klien.get("/health").json() == {"status": "ok"}


@pytest.mark.parametrize("kelas", pengaturan["kelas"])
def test_satu_foto_tiap_kelas(kelas):
    respon = kirim((GAMBAR / f"{kelas}.jpg").read_bytes())
    assert respon.status_code == 200
    assert respon.json()["kelas"] == kelas
    assert respon.json()["yakin"] is True


@pytest.mark.parametrize("jenis", ["PNG", "WEBP"])
def test_png_dan_webp(jenis):
    respon = kirim(simpan(Image.open(GAMBAR / "ac.jpg"), jenis))
    assert respon.json()["kelas"] == "ac"


def test_ragu_kalau_di_bawah_batas(monkeypatch):
    monkeypatch.setitem(pengaturan, "batas_ragu", 1.01)
    respon = kirim((GAMBAR / "ac.jpg").read_bytes())
    assert respon.json()["yakin"] is False


def test_benda_lain_selalu_ragu(monkeypatch):
    # Model yang dipakai belum punya kelas ini, jadi nama kelas AC yang diganti.
    monkeypatch.setitem(pengaturan, "kelas", ["benda_lain", "lampu", "meja_kursi", "proyektor"])
    respon = kirim((GAMBAR / "ac.jpg").read_bytes())
    assert respon.json()["kelas"] == "benda_lain"
    assert respon.json()["yakin"] is False


def test_foto_miring_ditegakkan_sesuai_exif():
    tegak = Image.open(GAMBAR / "proyektor.jpg")
    exif = Image.Exif()
    exif[0x0112] = 6  # HP dipegang tegak: gambarnya tersimpan miring 90 derajat
    miring = simpan(tegak.rotate(90, expand=True), "PNG", exif=exif)
    assert kirim(miring).json() == kirim(simpan(tegak, "PNG")).json()


def test_foto_rusak():
    isi = (GAMBAR / "ac.jpg").read_bytes()
    assert kirim(isi[: len(isi) // 2]).status_code == 400


@pytest.mark.parametrize("isi", [b"", b"ini bukan foto", simpan(Image.new("RGB", (9, 9)), "GIF")])
def test_bukan_foto(isi):
    assert kirim(isi).status_code == 400


def test_lebih_dari_8_mb():
    assert kirim(b"0" * (UKURAN_MAKS + 1)).status_code == 413


def test_lebih_dari_24_juta_piksel():
    assert kirim(simpan(Image.new("L", (6000, 4001)), "PNG")).status_code == 413


def test_tanpa_file():
    assert klien.post("/predict").status_code == 422
