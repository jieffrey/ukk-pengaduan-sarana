"""Menguji model dengan gambar yang belum pernah dilihatnya.

Jalankan dari folder ml/ setelah latih.py:  python evaluasi.py
Hasilnya masuk ke hasil/evaluasi.json, hasil/confusion-matrix.png, dan hasil/salah-tebak.png.
Gambar yang sama tapi tidak dipotong ke bendanya diuji terpisah ke hasil/foto-utuh.json.
Kalau dataset/foto-sekolah/<kelas>/ ada isinya, hasilnya ditulis terpisah ke hasil/foto-sekolah.json.
"""

import json
from pathlib import Path

import keras
import matplotlib.pyplot as plt
import numpy as np

from gambar import BENDA_LAIN, baca_folder
from latih import HASIL, ML, MODEL, SIAP, tulis_json, yang_ditampilkan

FOTO_SEKOLAH = ML / "dataset" / "foto-sekolah"
NAMA = {
    "ac": "AC",
    BENDA_LAIN: "Benda lain",
    "lampu": "Lampu",
    "meja_kursi": "Meja/Kursi",
    "proyektor": "Proyektor",
}


def muat(berkas: Path) -> tuple[keras.Model, list[str], float]:
    """Model beserta nama kelas dan batas ragunya."""
    pengaturan = json.loads(berkas.with_suffix(".json").read_text(encoding="utf-8"))
    return keras.models.load_model(berkas), pengaturan["kelas"], pengaturan["batas_ragu"]


def hitung(jawaban, tebakan, ditampilkan, kelas: list[str], batas_ragu: float) -> dict:
    """Akurasi, lalu precision, recall, dan F1 tiap kelas."""
    # Baris: kelas yang benar. Kolom: kelas yang ditebak.
    matriks = np.zeros((len(kelas), len(kelas)), dtype=int)
    for benar, tebak in zip(jawaban, tebakan):
        matriks[benar, tebak] += 1

    per_kelas = {}
    for nomor, nama in enumerate(kelas):
        if nama == BENDA_LAIN:  # diuji terpisah di uji_benda_lain
            continue
        tepat = matriks[nomor, nomor]
        # Dari semua yang ditebak kelas ini, berapa yang benar.
        precision = tepat / max(matriks[:, nomor].sum(), 1)
        # Dari semua gambar kelas ini, berapa yang dikenali.
        recall = tepat / max(matriks[nomor].sum(), 1)
        f1 = 2 * precision * recall / max(precision + recall, 1e-9)
        per_kelas[nama] = {
            "jumlah": int(matriks[nomor].sum()),
            "precision": round(float(precision), 4),
            "recall": round(float(recall), 4),
            "f1": round(float(f1), 4),
        }

    benar = jawaban == tebakan
    return {
        "jumlah": len(jawaban),
        "akurasi": round(float(benar.mean()), 4),
        "per_kelas": per_kelas,
        "confusion_matrix": matriks.tolist(),
        "batas_ragu": batas_ragu,
        "ditampilkan": int(ditampilkan.sum()),
        "ditampilkan_dan_benar": int((ditampilkan & benar).sum()),
    }


def gambar_matriks(matriks: list[list[int]], kelas: list[str]) -> None:
    nama = [NAMA[k] for k in kelas]
    # Baris benda lain selalu kosong, karena tidak ada di folder uji.
    baris_uji = [n for n, k in enumerate(kelas) if k != BENDA_LAIN]
    matriks = [matriks[n] for n in baris_uji]
    fig, ax = plt.subplots(figsize=(6, 5.2), layout="constrained")
    ax.imshow(matriks, cmap="Blues")
    ax.set_xticks(range(len(nama)), nama)
    ax.set_yticks(range(len(baris_uji)), [nama[n] for n in baris_uji])
    ax.set_xlabel("Tebakan model")
    ax.set_ylabel("Kelas yang benar")
    ax.set_title("Hasil tebakan di data uji")
    ax.spines[:].set_visible(False)
    ax.tick_params(length=0)
    for baris, isi in enumerate(matriks):
        for kolom, jumlah in enumerate(isi):
            warna = "white" if jumlah > np.max(matriks) / 2 else "#222222"
            ax.text(kolom, baris, jumlah, ha="center", va="center", color=warna, fontsize=13)
    fig.savefig(HASIL / "confusion-matrix.png", dpi=150)
    plt.close(fig)


def judul(benar: str, ditebak: str, keyakinan: float) -> str:
    return f"{benar}\nditebak {NAMA[ditebak]} {keyakinan:.2f}".replace(".", ",")


def gambar_salah(salah: list[tuple[np.ndarray, str]]) -> None:
    """Lembar berisi gambar yang salah ditebak beserta judulnya, enam gambar per baris."""
    baris = max(1, -(-len(salah) // 6))
    fig, petak = plt.subplots(
        baris, 6, figsize=(12, baris * 2.5), layout="constrained", squeeze=False
    )
    for ax in petak.flat:
        ax.axis("off")
    for ax, (gambar, tulisan) in zip(petak.flat, salah):
        ax.imshow(gambar.astype(np.uint8))
        ax.set_title(tulisan, fontsize=9)
    fig.savefig(HASIL / "salah-tebak.png", dpi=100)
    plt.close(fig)


def uji(model: keras.Model, folder: Path, kelas: list[str], batas_ragu: float):
    """Menebak semua gambar di folder. Output: hasil hitungan dan gambar yang salah ditebak."""
    gambar, jawaban, berkas = baca_folder(folder, kelas)
    nilai = model.predict(gambar, verbose=0)
    tebakan, keyakinan = nilai.argmax(axis=1), nilai.max(axis=1)
    ditampilkan = yang_ditampilkan(nilai, kelas, batas_ragu)
    hasil = hitung(jawaban, tebakan, ditampilkan, kelas, batas_ragu)

    salah = []
    hasil["salah_tebak"] = []
    for i in np.flatnonzero(tebakan != jawaban):
        benar, ditebak = kelas[jawaban[i]], kelas[tebakan[i]]
        salah.append((gambar[i], judul(NAMA[benar], ditebak, keyakinan[i])))
        hasil["salah_tebak"].append(
            {
                "file": f"{benar}/{berkas[i].name}",
                "ditebak": ditebak,
                "keyakinan": round(float(keyakinan[i]), 2),
            }
        )
    return hasil, salah


def uji_benda_lain(model: keras.Model, bagian: str, kelas: list[str], batas_ragu: float):
    """Foto yang bukan keempat kategori seharusnya tidak dapat tebakan."""
    gambar, _, _ = baca_folder(SIAP / "benda-lain", [bagian])
    nilai = model.predict(gambar, verbose=0)
    dapat_tebakan = np.flatnonzero(yang_ditampilkan(nilai, kelas, batas_ragu))

    ditebak = [kelas[nilai[i].argmax()] for i in dapat_tebakan]
    hasil = {
        "jumlah": len(gambar),
        "dapat_tebakan": len(dapat_tebakan),
        "ditebak": {nama: ditebak.count(nama) for nama in kelas if nama != BENDA_LAIN},
    }
    salah = [
        (gambar[i], judul("Benda lain", nama, nilai[i].max()))
        for i, nama in zip(dapat_tebakan, ditebak)
    ]
    return hasil, salah


def main() -> None:
    model, kelas, batas_ragu = muat(MODEL)

    hasil, salah = uji(model, SIAP / "uji", kelas, batas_ragu)
    hasil["benda_lain"], salah_lain = uji_benda_lain(model, "uji", kelas, batas_ragu)
    # Jenis benda yang tidak pernah ada di data latih.
    hasil["benda_lain_jenis_baru"], salah_baru = uji_benda_lain(
        model, "uji-baru", kelas, batas_ragu
    )
    tulis_json(HASIL / "evaluasi.json", hasil)
    gambar_matriks(hasil["confusion_matrix"], kelas)
    gambar_salah(salah + salah_lain + salah_baru)
    print(json.dumps(hasil, indent=2))

    hasil_utuh, _ = uji(model, SIAP / "foto-utuh", kelas, batas_ragu)
    tulis_json(HASIL / "foto-utuh.json", hasil_utuh)

    if len(baca_folder(FOTO_SEKOLAH, kelas)[0]) > 0:
        hasil_sekolah, _ = uji(model, FOTO_SEKOLAH, kelas, batas_ragu)
        tulis_json(HASIL / "foto-sekolah.json", hasil_sekolah)
    else:
        print("Belum ada foto di dataset/foto-sekolah/, jadi bagian itu dilewati.")


if __name__ == "__main__":
    main()
