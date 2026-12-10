#!/usr/bin/env bash
# Perintah render uji KayKit. Pemakaian: apps/anim/run.sh <ekstrak|cek|pratinjau|gerbang [gerakan…]|galeri|ekspor>
set -euo pipefail
BLENDER="${BLENDER:-$HOME/blender/blender-5.3.1-linux-x64/blender}"
ANIM="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$ANIM/../.." && pwd)"
ASET="$ROOT/assets/kaykit"
OUT="$ROOT/out"
blender_py() { "$BLENDER" -b --factory-startup --python-exit-code 1 --python "$ANIM/scripts/$1" -- "$ASET/ekstrak" "$OUT" "${@:2}"; }

case "${1:-}" in
  ekstrak)   cd "$ANIM" && python3 -m scripts.ekstrak "$ASET" ;;
  cek)       "$BLENDER" -b --version | head -1; blender_py cek_kerangka.py ;;
  pratinjau) mkdir -p "$OUT/pratinjau"; blender_py pratinjau.py ;;
  gerbang)   blender_py gerbang.py "${@:2}"
             mkdir -p "$ROOT/apps/web/public/sprites" && cp -r "$OUT/sprites/." "$ROOT/apps/web/public/sprites/"
             echo "Sprite disalin ke apps/web/public/sprites/"; cd "$ANIM" && python3 -m scripts.galeri "$OUT" ;;
  ekspor)    blender_py ekspor_glb.py ;;
  galeri)    cd "$ANIM" && python3 -m scripts.galeri "$OUT" ;;
  *) echo "Pemakaian: apps/anim/run.sh <ekstrak|cek|pratinjau|gerbang [gerakan…]|galeri|ekspor>" >&2; exit 2 ;;
esac
