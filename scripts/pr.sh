#!/usr/bin/env bash
# Buka, lihat, dan merge PR dari terminal. Di Windows, jalankan lewat Git Bash.
#
#   bash scripts/pr.sh buka                      push branch ini, buka PR ke main
#   bash scripts/pr.sh buka "Judul" isi.md       sama, tapi judul dan isi ditentukan
#   bash scripts/pr.sh lihat [nomor]             ringkasan, commit, dan file yang berubah
#   bash scripts/pr.sh merge [nomor]             merge ke main, lalu main lokal di-update
#
# Tanpa nomor, yang dipakai adalah PR milik branch yang sedang aktif.

set -euo pipefail

BASE="main"

gagal() {
  echo "Gagal: $1" >&2
  exit 1
}

cek_alat() {
  command -v gh >/dev/null || gagal "GitHub CLI (gh) belum ter-install."
  gh auth status >/dev/null 2>&1 || gagal "belum login. Jalankan: gh auth login"
}

cek_bersih() {
  [ -z "$(git status --porcelain)" ] || gagal "masih ada perubahan yang belum di-commit."
}

nomor_pr() {
  if [ -n "${1:-}" ]; then
    echo "$1"
  else
    gh pr view --json number --jq .number 2>/dev/null ||
      gagal "branch ini belum punya PR. Tulis nomornya, contoh: merge 2"
  fi
}

buka() {
  local judul="${1:-}" isi="${2:-}" branch
  branch="$(git branch --show-current)"
  [ -n "$branch" ] || gagal "sedang tidak berada di branch mana pun."
  [ "$branch" != "$BASE" ] || gagal "lagi di $BASE. Pindah ke branch fitur dulu."
  cek_bersih

  if [ -n "$isi" ]; then
    [ -f "$isi" ] || gagal "file $isi tidak ketemu."
  fi

  git push -u origin "$branch"

  if [ -z "$judul" ]; then
    gh pr create --base "$BASE" --head "$branch" --fill
  elif [ -n "$isi" ]; then
    gh pr create --base "$BASE" --head "$branch" --title "$judul" --body-file "$isi"
  else
    gh pr create --base "$BASE" --head "$branch" --title "$judul" \
      --body "$(git log --reverse --format='- %s' "origin/$BASE..HEAD")"
  fi
}

lihat() {
  local pr
  pr="$(nomor_pr "${1:-}")"
  gh pr view "$pr" --json number,title,state,headRefName,url,additions,deletions \
    --jq '"PR #\(.number): \(.title)\nStatus : \(.state)\nBranch : \(.headRefName)\nUbahan : +\(.additions) -\(.deletions)\nLink   : \(.url)"'
  echo
  echo "Commit:"
  gh pr view "$pr" --json commits --jq '.commits[] | "- " + .messageHeadline'
  echo
  echo "File:"
  gh pr diff "$pr" --name-only | sed 's/^/- /'
}

merge() {
  local pr status target jawab
  pr="$(nomor_pr "${1:-}")"
  cek_bersih

  status="$(gh pr view "$pr" --json state --jq .state)"
  [ "$status" = "OPEN" ] || gagal "PR #$pr statusnya $status, bukan OPEN."
  target="$(gh pr view "$pr" --json baseRefName --jq .baseRefName)"
  [ "$target" = "$BASE" ] || gagal "PR #$pr mengarah ke $target, bukan $BASE."

  lihat "$pr"
  echo
  read -r -p "Sudah direview dan mau di-merge? (y/n) " jawab
  [ "$jawab" = "y" ] || { echo "Batal, belum ada yang di-merge."; exit 0; }

  # --merge menjaga semua commit tetap ada di main (bukan squash).
  gh pr merge "$pr" --merge
  if [ "$(git branch --show-current)" = "$BASE" ]; then
    git pull --ff-only origin "$BASE"
  else
    # main di-update dulu baru pindah, supaya file yang sama tidak hilang-muncul.
    git fetch origin "$BASE:$BASE"
    git switch "$BASE"
  fi
  echo "Beres. PR #$pr sudah masuk $BASE dan $BASE lokal sudah terbaru."
}

cd "$(git rev-parse --show-toplevel)"

case "${1:-}" in
  buka)  cek_alat; buka "${2:-}" "${3:-}" ;;
  lihat) cek_alat; lihat "${2:-}" ;;
  merge) cek_alat; merge "${2:-}" ;;
  *)     sed -n '2,9p' "$0" | sed 's/^# \{0,1\}//' ;;
esac
