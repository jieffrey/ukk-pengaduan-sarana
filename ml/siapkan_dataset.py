"""Menyusun gambar latih, validasi, dan uji dari dataset yang sudah diunduh.

Jalankan dari folder ml/:  python siapkan_dataset.py
Gambarnya masuk ke dataset/siap/, jumlahnya ke hasil/dataset-baru.json, dan contohnya ke
hasil/contoh-dataset-baru.png.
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
from functools import cache
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

from gambar import BENDA_LAIN, UKURAN, siapkan_gambar

ML = Path(__file__).parent
UNDUHAN = ML / "dataset" / "unduhan"
SIAP = ML / "dataset" / "siap"
HASIL = ML / "hasil"

SEED = 42
PORSI_LATIH = 0.70
PORSI_VALIDASI = 0.15  # sisanya untuk uji
MAKS_PER_KELAS = 300

# Benda lain untuk menguji. Daftar dan jumlahnya tidak boleh berubah, supaya data ujinya tetap sama
# dan model yang baru bisa dibandingkan dengan yang lama.
JENIS_UJI = [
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
JUMLAH_JENIS_UJI = 100

# Benda lain untuk melatih kelas benda_lain: yang mungkin ada di sekolah.
JENIS_LATIH = [
    *JENIS_UJI,
    "CRT-Monitor",
    "CRT-TV",
    "Computer-Keyboard",
    "Computer-Mouse",
    "Electronic-Keyboard",
    "Laptop",
    "Refrigerator",
    "Server",
    "Smartphone",
    "Washing-Machine",
]
FURNITUR_LATIH = {
    "lemari": "almirah_dataset",
    "kulkas": "fridge dataset",
    "TV": "tv dataset",
}
# Tidak pernah dilatih. Untuk melihat apakah model mengenali "bukan keempatnya", bukan menghafal.
JENIS_BARU = ["Microwave", "Network-Switch", "Telephone-Set"]
JUMLAH_JENIS_BARU = 30
MAKS_EWASTE = 180
MAKS_FURNITUR = 120
# Dibaca lebih banyak dari yang dibutuhkan, karena sebagian akan tersaring.
DIBACA_PER_JENIS = 40

# Ruang di sekeliling benda, dibandingkan dengan sisi terpanjang kotaknya.
PINGGIRAN = 0.15
# Kotak yang lebih kecil dari ini (piksel) akan buram kalau dibesarkan ke 224.
KOTAK_TERKECIL = 75
# Piksel yang semua warnanya di bawah nilai ini dianggap hitam buatan Roboflow.
BATAS_HITAM = 12
# Potongan dengan bagian hitam lebih banyak dari ini dilewati, misalnya foto yang pernah diputar.
MAKS_HITAM = 0.05
# Foto utuh hanya dipakai kalau sisi terpanjang bendanya paling sedikit sekian piksel di 224 x 224.
BENDA_TERKECIL = 40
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


@cache
def baca_label(folder: str) -> list[tuple[Path, str]]:
    """Semua file label di satu dataset beserta isinya. Disimpan, karena dibaca berkali-kali."""
    berkas = sorted((UNDUHAN / folder).glob("*/labels/*.txt"))
    return [(b, b.read_text()) for b in berkas]


def kotak_terbesar(label: str, nomor_kelas: set[int]) -> tuple[float, float, float, float] | None:
    """Kotak paling besar milik kelas yang dicari: (kiri, atas, kanan, bawah), bernilai 0 sampai 1."""
    kotak = []
    for baris in label.splitlines():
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
    for label, isi in baca_label(folder):
        kotak = kotak_terbesar(isi, nomor)
        if kotak:
            # "aug3_off_46_jpg.rf.a1b2.jpg" dan "aug5_off_46_jpg.rf.c3d4.jpg" berasal dari satu foto.
            asal = re.sub(r"^aug\d+_", "", label.name.split(".rf.")[0])
            berkas = label.parent.parent / "images" / f"{label.stem}.jpg"
            hasil.append(Foto(berkas, kelas, sumber, asal, kotak))
    return hasil


def baca_furnitur(folder: str, sumber: str, kelas: str) -> list[Foto]:
    """Foto dari dataset furniture. File yang isinya sama persis hanya diambil satu."""
    unik = {}
    for berkas in sorted((UNDUHAN / "furniture" / folder).glob("*.jpeg")):
        isi = hashlib.md5(berkas.read_bytes()).hexdigest()
        if isi in unik:
            unik[isi].banyak_berkas += 1
        else:
            unik[isi] = Foto(berkas, kelas, sumber, isi)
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


def ada_kembarannya(sidik: np.ndarray, sidik_lain: list[np.ndarray]) -> bool:
    """Benar kalau salah satu dari delapan arah gambar ini mirip dengan salah satu gambar lain."""
    return bool(sidik_lain) and (sidik @ np.transpose(sidik_lain)).max() >= BATAS_KEMBAR


def buang_kembar(daftar: list[Foto], sudah_ada: list[Foto]) -> list[Foto]:
    """Menyisakan satu gambar dari tiap kumpulan gambar yang mirip, di kelas mana pun.

    Karena yang tersisa cuma satu, gambar kembar tidak mungkin terbagi ke data latih dan data uji.
    Gambar yang mirip dengan salah satu di `sudah_ada` juga dibuang.
    """
    disimpan = []
    sidik_disimpan = [foto.sidik[0] for foto in sudah_ada]
    for foto in daftar:
        if not ada_kembarannya(foto.sidik, sidik_disimpan):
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


def saring(ditemukan: list[Foto], sudah_ada: list[Foto]) -> tuple[list, list, list]:
    """Membuang salinan dan gambar kembar, lalu memotong sisanya.

    Output: foto asal, foto tanpa kembar, dan pasangan (foto, potongannya) yang layak dipakai.
    """
    with ProcessPoolExecutor() as pekerja:
        terbaca = [foto for foto in pekerja.map(ukur, ditemukan, chunksize=20) if foto]
        asal = salinan_terbaik(terbaca)
        unik = buang_kembar(asal, sudah_ada)
        potongan = [p for p in zip(unik, pekerja.map(potong, unik, chunksize=20)) if p[1]]
    return asal, unik, potongan


def kelompokkan(potongan: list[tuple[Foto, Image.Image]]) -> dict[str, dict[str, list]]:
    """Mengelompokkan pasangan (foto, potongannya) per kelas, lalu per sumber."""
    per_kelas = defaultdict(lambda: defaultdict(list))
    for foto, gambar in potongan:
        per_kelas[foto.kelas][foto.sumber].append((foto, gambar))
    return per_kelas


def utuh_untuk_latih(foto: Foto) -> Image.Image | None:
    """Foto Roboflow tanpa dipotong, atau None kalau bendanya terlalu kecil atau banyak hitamnya."""
    if not foto.kotak:
        return None
    gambar = Image.open(foto.berkas).convert("RGB")
    # Dibersihkan seperti potongannya, supaya bintik tidak jadi petunjuk kelas.
    gambar = gambar.filter(ImageFilter.MedianFilter(3))
    kiri, atas, kanan, bawah = batas_isi(gambar)
    lebar = (foto.kotak[2] - foto.kotak[0]) * gambar.width / (kanan - kiri)
    tinggi = (foto.kotak[3] - foto.kotak[1]) * gambar.height / (bawah - atas)
    gambar = gambar.crop((kiri, atas, kanan, bawah))
    if max(lebar, tinggi) * UKURAN < BENDA_TERKECIL or 1 - topeng_isi(gambar).mean() > MAKS_HITAM:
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
    """Delapan gambar acak dari data latih per kelas, satu baris satu kelas."""
    kelas = sorted(folder.name for folder in (SIAP / "latih").iterdir())
    lembar = Image.new("RGB", (8 * 224, len(kelas) * 224))
    for baris, nama in enumerate(kelas):
        gambar = sorted((SIAP / "latih" / nama).glob("*.jpg"))
        for kolom, berkas in enumerate(acak.sample(gambar, 8)):
            lembar.paste(Image.open(berkas), (kolom * 224, baris * 224))
    lembar.save(HASIL / "contoh-dataset-baru.png")


def susun_empat_kelas(acak: random.Random) -> tuple[dict, list[Foto], list[Foto]]:
    """Menyusun empat kelas utama, dan foto benda lain untuk validasi dan uji.

    Urutan membaca dan mengacaknya tidak boleh diubah, karena menentukan isi data uji.
    Output: jumlah per kelas, semua foto yang ditemukan, dan foto yang tersisa tanpa kembar.
    """
    benda_lain = baca_yolo("e-waste-lengkap", "E-waste, benda lain", BENDA_LAIN, JENIS_UJI)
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
        *baca_furnitur("chair_dataset", "Furniture, kursi", "meja_kursi"),
        *baca_furnitur("table dataset", "Furniture, meja", "meja_kursi"),
        *acak.sample(benda_lain, JUMLAH_JENIS_UJI),
    ]
    asal, unik, potongan = saring(ditemukan, [])
    acak.shuffle(potongan)
    per_kelas = kelompokkan(potongan)

    lain = [gambar for _, gambar in per_kelas.pop(BENDA_LAIN)["E-waste, benda lain"]]
    tengah = len(lain) // 2
    simpan(lain[:tengah], SIAP / "validasi" / BENDA_LAIN, "benda-lain")
    simpan(lain[tengah:], SIAP / "benda-lain" / "uji", "benda-lain")

    # Tiap sumber dibagi sendiri, supaya semuanya ada di data latih, validasi, dan uji.
    dibagi = {
        kelas: {s: bagi(daftar) for s, daftar in ambil_rata(per_sumber, MAKS_PER_KELAS).items()}
        for kelas, per_sumber in sorted(per_kelas.items())
    }
    # Beberapa foto diunggah dua kali dengan zoom yang berbeda, jadi kembarannya baru ketahuan
    # setelah dipotong. Data uji tidak boleh berubah, jadi yang dibuang yang di latih dan validasi.
    sidik_uji = [
        hitung_sidik(gambar)[0]
        for per_sumber in dibagi.values()
        for bagian in per_sumber.values()
        for _, gambar in bagian["uji"]
    ]

    laporan = {}
    for kelas, per_sumber in dibagi.items():
        jumlah = {"latih": 0, "validasi": 0, "uji": 0, "latih_utuh": 0, "validasi_utuh": 0}
        rincian = {}
        for sumber, per_bagian in per_sumber.items():
            nama = re.sub(r"\W+", "-", sumber.lower())
            dipakai = 0
            for bagian, isi in per_bagian.items():
                if bagian != "uji":
                    isi = [p for p in isi if not ada_kembarannya(hitung_sidik(p[1]), sidik_uji)]
                simpan([gambar for _, gambar in isi], SIAP / bagian / kelas, nama)
                jumlah[bagian] += len(isi)
                dipakai += len(isi)
                if bagian == "uji":
                    utuh = [foto_utuh(foto) for foto, _ in isi]
                    simpan(utuh, SIAP / "foto-utuh" / kelas, nama)
                else:
                    # Foto siswa tidak dipotong, jadi model juga belajar dari foto utuhnya.
                    utuh = [gambar for foto, _ in isi if (gambar := utuh_untuk_latih(foto))]
                    simpan(utuh, SIAP / bagian / kelas, f"{nama}-utuh")
                    jumlah[f"{bagian}_utuh"] += len(utuh)
            rincian[sumber] = {
                "berkas": sum(f.banyak_berkas for f in ditemukan if f.sumber == sumber),
                "foto_asal": sum(f.sumber == sumber for f in asal),
                "tanpa_kembar": sum(f.sumber == sumber for f in unik),
                "layak_potong": len(per_kelas[kelas][sumber]),
                "mirip_data_uji": sum(map(len, per_bagian.values())) - dipakai,
                "dipakai": dipakai,
            }
        laporan[kelas] = {**jumlah, "sumber": rincian}
    laporan[BENDA_LAIN] = {"latih": 0, "validasi": tengah, "uji": len(lain) - tengah}
    return laporan, ditemukan, unik


def tambah_benda_lain(
    acak: random.Random, laporan: dict, ditemukan: list[Foto], unik: list[Foto]
) -> None:
    """Menambah foto untuk melatih kelas benda_lain, dan jenis baru yang hanya untuk diuji.

    Foto yang sudah dipakai, salinannya, dan yang mirip dengannya tidak diambil lagi.
    """
    asal_dipakai = {foto.asal for foto in ditemukan}

    def baca_jenis(jenis: str) -> list[Foto]:
        foto = baca_yolo("e-waste-lengkap", jenis, BENDA_LAIN, [jenis])
        foto = [f for f in foto if f.asal not in asal_dipakai]
        return acak.sample(foto, min(len(foto), DIBACA_PER_JENIS))

    baru = [foto for jenis in JENIS_BARU for foto in baca_jenis(jenis)]
    _, unik_baru, potongan = saring(baru, unik)
    uji_baru = ambil_rata(kelompokkan(potongan)[BENDA_LAIN], JUMLAH_JENIS_BARU)
    for jenis, daftar in uji_baru.items():
        simpan([gambar for _, gambar in daftar], SIAP / "benda-lain" / "uji-baru", jenis.lower())

    # Foto apa pun yang memuat jenis baru tidak ikut dilatih, walaupun yang dipotong benda lainnya.
    asal_dipakai |= {f.asal for f in baca_yolo("e-waste-lengkap", "", BENDA_LAIN, JENIS_BARU)}
    ewaste = [foto for jenis in JENIS_LATIH for foto in baca_jenis(jenis)]
    furnitur = [
        f for n, folder in FURNITUR_LATIH.items() for f in baca_furnitur(folder, n, BENDA_LAIN)
    ]
    acak.shuffle(furnitur)
    _, _, potongan = saring([*ewaste, *furnitur], [*unik, *unik_baru])
    per_jenis = kelompokkan(potongan)[BENDA_LAIN]
    dipakai = {
        **ambil_rata({j: per_jenis[j] for j in JENIS_LATIH}, MAKS_EWASTE),
        **ambil_rata({j: per_jenis[j] for j in FURNITUR_LATIH}, MAKS_FURNITUR),
    }
    for jenis, daftar in dipakai.items():
        gambar = [g for _, g in daftar]
        batas = round(len(gambar) * (1 - PORSI_VALIDASI))
        simpan(gambar[:batas], SIAP / "latih" / BENDA_LAIN, jenis.lower())
        simpan(gambar[batas:], SIAP / "validasi" / BENDA_LAIN, jenis.lower())
        laporan[BENDA_LAIN]["latih"] += batas
        laporan[BENDA_LAIN]["validasi"] += len(gambar) - batas
    laporan[BENDA_LAIN]["uji_jenis_baru"] = {j: len(d) for j, d in uji_baru.items()}
    laporan[BENDA_LAIN]["sumber"] = {j: len(d) for j, d in dipakai.items()}


def main() -> None:
    acak = random.Random(SEED)
    shutil.rmtree(SIAP, ignore_errors=True)
    HASIL.mkdir(exist_ok=True)
    kelas, ditemukan, unik = susun_empat_kelas(acak)
    tambah_benda_lain(acak, kelas, ditemukan, unik)

    # Dihitung dari foto asalnya. Bentuk utuh adalah foto yang sama, jadi tidak dihitung lagi.
    total = {nama: isi["latih"] + isi["validasi"] + isi["uji"] for nama, isi in kelas.items()}
    laporan = {
        "seed": SEED,
        "kelas": {nama: {"total": total[nama], **isi} for nama, isi in sorted(kelas.items())},
        "selisih_terbanyak_dan_tersedikit": round(max(total.values()) / min(total.values()), 2),
    }
    teks = json.dumps(laporan, indent=2, ensure_ascii=False)
    (HASIL / "dataset-baru.json").write_text(teks + "\n", encoding="utf-8", newline="\n")
    print(teks)
    buat_lembar_contoh(acak)


if __name__ == "__main__":
    main()
