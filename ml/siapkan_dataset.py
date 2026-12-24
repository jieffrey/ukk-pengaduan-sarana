"""Menyusun gambar latih, validasi, dan uji dari dataset yang sudah diunduh.

Jalankan dari folder ml/:  python siapkan_dataset.py
Gambarnya masuk ke dataset/siap/, jumlahnya ke hasil/dataset.json, dan contohnya ke
hasil/contoh-dataset.png.
"""

import ast
import hashlib
import json
import random
import re
import shutil
from collections import defaultdict
from concurrent.futures import ProcessPoolExecutor
from dataclasses import dataclass, field
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

from gambar import siapkan_gambar

ML = Path(__file__).parent
UNDUHAN = ML / "dataset" / "unduhan"
SIAP = ML / "dataset" / "siap"
HASIL = ML / "hasil"

SEED = 42
PORSI_LATIH = 0.70
PORSI_VALIDASI = 0.15  # sisanya untuk uji
MAKS_PER_KELAS = 300

# Benda lain yang juga ada di sekolah. Tidak dilatih, hanya untuk memeriksa apakah model ragu
# saat yang difoto bukan salah satu dari empat kelas.
BENDA_LAIN = [
    "Flat-Panel-Monitor",
    "Flat-Panel-TV",
    "Desktop-PC",
    "Printer",
    "Router",
    "Smoke-Detector",
    "Ceiling-Fan",
    "Floor-Fan",
    "Exhaust-Fan",
    "Cooled-Dispenser",
]
JUMLAH_BENDA_LAIN = 100

# Ruang di sekeliling benda, dibandingkan dengan sisi terpanjang kotaknya.
PINGGIRAN = 0.15
# Kotak yang lebih kecil dari ini (piksel) akan buram kalau dibesarkan ke 224.
KOTAK_TERKECIL = 75
# Piksel yang semua warnanya di bawah nilai ini dianggap hitam buatan Roboflow.
BATAS_HITAM = 12
# Potongan dengan bagian hitam lebih banyak dari ini dilewati, misalnya foto yang pernah diputar.
MAKS_HITAM = 0.05
# Dua gambar dianggap kembar kalau korelasi sidiknya paling sedikit sekian. Nilai 1 berarti sama.
BATAS_KEMBAR = 0.93


@dataclass
class Foto:
    berkas: Path
    kelas: str
    sumber: str
    asal: str  # nama foto sebelum digandakan oleh pembuat datasetnya
    kotak: tuple[float, float, float, float] | None = None  # 0 sampai 1. None: seluruh gambar
    banyak_berkas: int = 1  # lebih dari 1 kalau ada file lain yang isinya sama persis
    sidik: np.ndarray | None = field(default=None, repr=False)
    mutu: tuple = ()


# ---------------------------------------------------------------- membaca dataset


def kotak_terbesar(label: Path, nomor_kelas: set[int]) -> tuple[float, float, float, float] | None:
    """Kotak paling besar milik kelas yang dicari: (kiri, atas, kanan, bawah), bernilai 0 sampai 1."""
    kotak = []
    for baris in label.read_text().splitlines():
        nomor, *angka = baris.split() or ["-1"]
        if int(nomor) not in nomor_kelas:
            continue
        angka = [float(a) for a in angka]
        if len(angka) == 4:  # kotak: titik tengah, lebar, tinggi
            x, y, lebar, tinggi = angka
            kotak.append((x - lebar / 2, y - tinggi / 2, x + lebar / 2, y + tinggi / 2))
        else:  # poligon: x1 y1 x2 y2 ...
            x, y = angka[::2], angka[1::2]
            kotak.append((min(x), min(y), max(x), max(y)))
    return max(kotak, key=lambda k: (k[2] - k[0]) * (k[3] - k[1]), default=None)


def baca_yolo(folder: str, sumber: str, kelas: str, nama_kelas: list[str]) -> list[Foto]:
    """Foto dari dataset deteksi yang memuat salah satu nama kelas."""
    akar = UNDUHAN / folder
    daftar_nama = ast.literal_eval(
        re.search(r"names: (\[.*?\])", (akar / "data.yaml").read_text(), re.DOTALL).group(1)
    )
    nomor = {daftar_nama.index(nama) for nama in nama_kelas}

    hasil = []
    for label in sorted(akar.glob("*/labels/*.txt")):
        kotak = kotak_terbesar(label, nomor)
        if kotak:
            # "aug3_off_46_jpg.rf.a1b2.jpg" dan "aug5_off_46_jpg.rf.c3d4.jpg" berasal dari satu foto.
            asal = re.sub(r"^aug\d+_", "", label.name.split(".rf.")[0])
            berkas = label.parent.parent / "images" / f"{label.stem}.jpg"
            hasil.append(Foto(berkas, kelas, sumber, asal, kotak))
    return hasil


def baca_furnitur(folder: str, sumber: str) -> list[Foto]:
    """Foto kursi atau meja. File yang isinya sama persis hanya diambil satu."""
    unik = {}
    for berkas in sorted((UNDUHAN / "furniture" / folder).glob("*.jpeg")):
        isi = hashlib.md5(berkas.read_bytes()).hexdigest()
        if isi in unik:
            unik[isi].banyak_berkas += 1
        else:
            unik[isi] = Foto(berkas, "meja_kursi", sumber, isi)
    return list(unik.values())


# ---------------------------------------------------------------- menyaring


def topeng_isi(gambar: Image.Image) -> np.ndarray:
    """True untuk piksel yang bukan hitam."""
    return np.asarray(gambar.convert("RGB")).max(axis=2) > BATAS_HITAM


def batas_isi(gambar: Image.Image) -> tuple[int, int, int, int]:
    """Bagian foto tanpa pinggiran hitam tambahan: (kiri, atas, kanan, bawah).

    Dua piksel di tepinya ikut dibuang, karena warnanya masih bercampur hitam.
    """
    isi = topeng_isi(gambar)
    kolom = np.flatnonzero(isi.mean(axis=0) > 0.05)
    baris = np.flatnonzero(isi.mean(axis=1) > 0.05)
    return kolom[0] + 2, baris[0] + 2, kolom[-1] - 1, baris[-1] - 1


def hitung_sidik(gambar: Image.Image) -> np.ndarray:
    """Sidik gambar untuk delapan arah: empat putaran, masing-masing juga dicerminkan.

    Tiap sidik adalah gambar abu-abu 16 x 16 yang terang dan kontrasnya disamakan, jadi hasil kali
    dua sidik adalah korelasinya.
    """
    kecil = gambar.crop(batas_isi(gambar)).convert("L").resize((16, 16), Image.Resampling.BOX)
    sidik = []
    for cermin in (kecil, kecil.transpose(Image.Transpose.FLIP_LEFT_RIGHT)):
        for sudut in (0, 90, 180, 270):
            nilai = np.asarray(cermin.rotate(sudut), dtype=float).flatten()
            nilai -= nilai.mean()
            sidik.append(nilai / np.linalg.norm(nilai))
    return np.array(sidik)


def ukur(foto: Foto) -> Foto | None:
    """Mengisi sidik dan mutu foto. Gambar yang rusak dilewati."""
    try:
        gambar = Image.open(foto.berkas).convert("RGB")
    except OSError:
        return None
    foto.sidik = hitung_sidik(gambar)

    berwarna = bool(np.asarray(gambar.convert("HSV"))[:, :, 1].mean() > 3)
    hitam = 1 - topeng_isi(gambar).mean()
    # Bintik dibuang dulu, karena gambar berbintik terhitung paling tajam.
    halus = np.asarray(gambar.convert("L").filter(ImageFilter.MedianFilter(3)), dtype=float)
    tajam = np.abs(np.diff(halus, axis=0)).mean() + np.abs(np.diff(halus, axis=1)).mean()
    foto.mutu = (berwarna, -round(hitam, 1), tajam)
    return foto


def salinan_terbaik(daftar: list[Foto]) -> list[Foto]:
    """Satu salinan per foto asal: yang berwarna, paling sedikit hitamnya, lalu paling tajam."""
    per_asal = defaultdict(list)
    for foto in daftar:
        per_asal[foto.kelas, foto.asal].append(foto)
    return [max(salinan, key=lambda foto: foto.mutu) for salinan in per_asal.values()]


def buang_kembar(daftar: list[Foto]) -> list[Foto]:
    """Menyisakan satu gambar dari tiap kumpulan gambar yang mirip, di kelas mana pun.

    Karena yang tersisa cuma satu, gambar kembar tidak mungkin terbagi ke data latih dan data uji.
    """
    disimpan = []
    sidik_disimpan = []
    for foto in daftar:
        # Baris: delapan arah foto ini. Kolom: foto yang sudah disimpan.
        if disimpan and (foto.sidik @ np.transpose(sidik_disimpan)).max() >= BATAS_KEMBAR:
            continue
        disimpan.append(foto)
        sidik_disimpan.append(foto.sidik[0])
    return disimpan


def geser(pusat: float, sisi: float, awal: int, akhir: int) -> tuple[int, int]:
    """Rentang sepanjang `sisi` di sekitar `pusat`, digeser supaya tidak keluar dari foto."""
    sisi = min(sisi, akhir - awal)
    mulai = min(max(pusat - sisi / 2, awal), akhir - sisi)
    return round(mulai), round(mulai + sisi)


def potong(foto: Foto) -> Image.Image | None:
    """Memotong benda dari fotonya. Output: gambar 224 x 224, atau None kalau tidak layak dipakai."""
    gambar = Image.open(foto.berkas).convert("RGB")
    if foto.kotak:
        # Sebagian foto diberi bintik oleh pembuat datasetnya, terutama foto AC. Semua foto
        # Roboflow dibersihkan dengan cara yang sama, supaya bintik tidak jadi petunjuk kelas.
        gambar = gambar.filter(ImageFilter.MedianFilter(3))
        kiri, atas, kanan, bawah = np.multiply(foto.kotak, (gambar.width, gambar.height) * 2)
        sisi = max(kanan - kiri, bawah - atas)
        if sisi < KOTAK_TERKECIL:
            return None

        # Dipotong persegi, supaya lampu yang panjang dan tipis tidak jadi gepeng.
        sisi *= 1 + 2 * PINGGIRAN
        isi = batas_isi(gambar)
        x = geser((kiri + kanan) / 2, sisi, isi[0], isi[2])
        y = geser((atas + bawah) / 2, sisi, isi[1], isi[3])
        gambar = gambar.crop((x[0], y[0], x[1], y[1]))
        if 1 - topeng_isi(gambar).mean() > MAKS_HITAM:
            return None
    return siapkan_gambar(gambar)


def foto_utuh(foto: Foto) -> Image.Image:
    """Foto yang sama tanpa dipotong ke bendanya, seperti yang dikirim siswa."""
    gambar = Image.open(foto.berkas).convert("RGB")
    return siapkan_gambar(gambar.crop(batas_isi(gambar)) if foto.kotak else gambar)


# ---------------------------------------------------------------- membagi dan menyimpan


def ambil_rata(per_sumber: dict[str, list], batas: int) -> dict[str, list]:
    """Mengambil paling banyak `batas` gambar, dibagi rata antar sumber.

    Jatah sumber yang isinya sedikit dipakai oleh sumber berikutnya.
    """
    hasil = {}
    for nomor, sumber in enumerate(sorted(per_sumber, key=lambda s: len(per_sumber[s]))):
        jatah = batas // (len(per_sumber) - nomor)
        hasil[sumber] = per_sumber[sumber][:jatah]
        batas -= len(hasil[sumber])
    return hasil


def bagi(daftar: list) -> dict[str, list]:
    latih = round(len(daftar) * PORSI_LATIH)
    validasi = round(len(daftar) * (PORSI_LATIH + PORSI_VALIDASI))
    return {
        "latih": daftar[:latih],
        "validasi": daftar[latih:validasi],
        "uji": daftar[validasi:],
    }


def simpan(daftar: list[Image.Image], folder: Path, nama: str) -> None:
    folder.mkdir(parents=True, exist_ok=True)
    for nomor, gambar in enumerate(daftar, start=1):
        gambar.save(folder / f"{nama}-{nomor:03}.jpg", quality=95)


def buat_lembar_contoh(acak: random.Random) -> None:
    """Delapan gambar acak per kelas, satu baris satu kelas."""
    kelas = sorted(folder.name for folder in (SIAP / "latih").iterdir())
    lembar = Image.new("RGB", (8 * 224, len(kelas) * 224))
    for baris, nama in enumerate(kelas):
        potongan = [b for b in sorted(SIAP.glob(f"*/{nama}/*.jpg")) if "foto-utuh" not in b.parts]
        for kolom, berkas in enumerate(acak.sample(potongan, 8)):
            lembar.paste(Image.open(berkas), (kolom * 224, baris * 224))
    lembar.save(HASIL / "contoh-dataset.png")


def main() -> None:
    acak = random.Random(SEED)
    benda_lain = baca_yolo("e-waste-lengkap", "E-waste, benda lain", "benda_lain", BENDA_LAIN)
    lampu = ["Straight-Tube-Fluorescent-Lamp", "Compact-Fluorescent-Lamps"]
    # Proyektor dibaca lebih dulu, karena beberapa foto kelas memuat proyektor dan AC sekaligus.
    # Satu foto hanya dipakai sekali, dan di foto itu proyektornya lebih besar daripada AC-nya.
    ditemukan = [
        *baca_yolo("e-waste-lengkap", "E-waste, proyektor", "proyektor", ["Projector"]),
        *baca_yolo("ac", "AC dinding", "ac", ["Wall-mounted type AC"]),
        *baca_yolo("e-waste-lengkap", "E-waste, AC", "ac", ["Air-Conditioner"]),
        *baca_yolo("ac", "AC kaset", "ac", ["4way ceiling cassette type AC"]),
        *baca_yolo("e-waste-lengkap", "E-waste, lampu tabung", "lampu", lampu[:1]),
        *baca_yolo("e-waste-lengkap", "E-waste, lampu hemat energi", "lampu", lampu[1:]),
        *baca_furnitur("chair_dataset", "Furniture, kursi"),
        *baca_furnitur("table dataset", "Furniture, meja"),
        *acak.sample(benda_lain, JUMLAH_BENDA_LAIN),
    ]
    with ProcessPoolExecutor() as pekerja:
        terbaca = [foto for foto in pekerja.map(ukur, ditemukan, chunksize=20) if foto]
    asal = salinan_terbaik(terbaca)
    unik = buang_kembar(asal)
    with ProcessPoolExecutor() as pekerja:
        potongan = [p for p in zip(unik, pekerja.map(potong, unik, chunksize=20)) if p[1]]

    acak.shuffle(potongan)
    per_kelas = defaultdict(lambda: defaultdict(list))
    for foto, gambar in potongan:
        per_kelas[foto.kelas][foto.sumber].append((foto, gambar))

    shutil.rmtree(SIAP, ignore_errors=True)
    HASIL.mkdir(exist_ok=True)

    lain = [gambar for _, gambar in per_kelas.pop("benda_lain")["E-waste, benda lain"]]
    tengah = len(lain) // 2
    simpan(lain[:tengah], SIAP / "benda-lain" / "validasi", "benda-lain")
    simpan(lain[tengah:], SIAP / "benda-lain" / "uji", "benda-lain")

    laporan = {"seed": SEED, "kelas": {}}
    for kelas, per_sumber in sorted(per_kelas.items()):
        jumlah = {"latih": 0, "validasi": 0, "uji": 0}
        rincian = {}
        for sumber, daftar in ambil_rata(per_sumber, MAKS_PER_KELAS).items():
            nama = re.sub(r"\W+", "-", sumber.lower())
            # Tiap sumber dibagi sendiri, supaya semuanya ada di data latih, validasi, dan uji.
            for bagian, isi in bagi(daftar).items():
                simpan([gambar for _, gambar in isi], SIAP / bagian / kelas, nama)
                if bagian == "uji":
                    simpan([foto_utuh(foto) for foto, _ in isi], SIAP / "foto-utuh" / kelas, nama)
                jumlah[bagian] += len(isi)
            rincian[sumber] = {
                "berkas": sum(f.banyak_berkas for f in ditemukan if f.sumber == sumber),
                "foto_asal": sum(f.sumber == sumber for f in asal),
                "tanpa_kembar": sum(f.sumber == sumber for f in unik),
                "layak_potong": len(per_sumber[sumber]),
                "dipakai": len(daftar),
            }
        laporan["kelas"][kelas] = {**jumlah, "total": sum(jumlah.values()), "sumber": rincian}

    total = [isi["total"] for isi in laporan["kelas"].values()]
    laporan["selisih_terbanyak_dan_tersedikit"] = round(max(total) / min(total), 2)
    laporan["benda_lain"] = {"validasi": tengah, "uji": len(lain) - tengah}
    teks = json.dumps(laporan, indent=2, ensure_ascii=False)
    (HASIL / "dataset.json").write_text(teks + "\n", encoding="utf-8", newline="\n")
    print(teks)
    buat_lembar_contoh(acak)


if __name__ == "__main__":
    main()
