#!/usr/bin/env bash
# Kumpulkan berkas yang diserahkan ke penguji. Di Windows, jalankan lewat Git Bash.
#
#   bash scripts/paket.sh             isi paket diambil dari main
#   bash scripts/paket.sh <branch>    diambil dari branch lain, untuk mencoba sebelum merge
#
# Hasilnya paket/pengaduan-sarana.zip. Yang masuk hanya file yang sudah di-commit, jadi .env,
# node_modules, dataset, dan foto kiriman tidak ikut.

set -euo pipefail

SUMBER="${1:-main}"
NAMA="pengaduan-sarana"
# tar bawaan Windows bisa membuat zip. tar milik Git Bash tidak bisa.
TAR_WINDOWS="/c/Windows/System32/tar.exe"

gagal() {
  echo "Gagal: $1" >&2
  exit 1
}

cd "$(dirname "$0")/.."

[ -z "$(git status --porcelain)" ] ||
  gagal "masih ada perubahan yang belum di-commit. Commit dulu, lalu jalankan lagi."
git rev-parse --verify --quiet "$SUMBER^{commit}" >/dev/null || gagal "$SUMBER tidak ketemu."
git cat-file -e "$SUMBER:scripts/BACA-DULU.txt" 2>/dev/null ||
  gagal "$SUMBER belum berisi scripts/BACA-DULU.txt. Merge dulu branch paketnya."
[ -x "$TAR_WINDOWS" ] || gagal "$TAR_WINDOWS tidak ada. Script ini butuh Windows 10 ke atas."

# Disusun di folder sementara, yang dihapus begitu script selesai atau berhenti.
SEMENTARA="$(mktemp -d)"
trap 'rm -rf "$SEMENTARA"' EXIT

ISI="$SEMENTARA/$NAMA"
KODE="$ISI/1-kode-program"
DOKUMEN="$ISI/3-dokumentasi"
mkdir -p "$KODE" "$ISI/2-database" "$ISI/4-laporan-evaluasi"

git archive "$SUMBER" | tar -x -C "$KODE"
mv "$KODE/docs" "$DOKUMEN"
mv "$DOKUMEN/database.sql" "$ISI/2-database/"
mv "$DOKUMEN/evaluasi.md" "$ISI/4-laporan-evaluasi/"
mv "$KODE/scripts/BACA-DULU.txt" "$ISI/"

# Letak foldernya berubah, jadi tautan antar dokumen disesuaikan.
sed -i -E \
  -e 's#\]\(\.\./(README\.md|ml/|iot/)#](../1-kode-program/\1#g' \
  -e 's#\]\(database\.sql#](../2-database/database.sql#g' \
  -e 's#\]\(evaluasi\.md#](../4-laporan-evaluasi/evaluasi.md#g' \
  "$DOKUMEN"/*.md
sed -i -E \
  -e 's#\]\(\.\./(ml|iot)/#](../1-kode-program/\1/#g' \
  -e 's#\]\(([a-z]+\.md)#](../3-dokumentasi/\1#g' \
  "$ISI/4-laporan-evaluasi/evaluasi.md"
sed -i 's#](\.\./docs/#](../../3-dokumentasi/#g' "$KODE/ml/README.md" "$KODE/iot/README.md"

# Versi Word berisi NIS, jadi tidak di-commit dan diambil dari paket/word/.
sertakan_word() {
  if [ -f "paket/word/$1" ]; then
    cp "paket/word/$1" "$2/"
  else
    echo "Catatan: paket/word/$1 tidak ada, jadi paketnya tanpa file itu."
  fi
}
sertakan_word "Dokumentasi.docx" "$DOKUMEN"
sertakan_word "Laporan Evaluasi.docx" "$ISI/4-laporan-evaluasi"

mkdir -p paket
rm -f "paket/$NAMA.zip"
"$TAR_WINDOWS" -a -c -f "paket/$NAMA.zip" -C "$(cygpath -w "$SEMENTARA")" "$NAMA"

echo "Jadi: paket/$NAMA.zip ($(du -h "paket/$NAMA.zip" | cut -f1)), dari $SUMBER $(git rev-parse --short "$SUMBER")"
