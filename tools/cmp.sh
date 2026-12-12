#!/usr/bin/env bash
# Targeted stills. See docs/TOOLS.md for the individual image utilities.
set -euo pipefail
N=${1:-}
[[ "$N" =~ ^[a-zA-Z0-9_-]+$ ]] || { echo "Usage: tools/cmp.sh NAME [--crop x0 y0 x1 y1] t1 ..." >&2; exit 1; }
shift
D=tmp_out/cmp/$N
mkdir -p "$D"
if [[ ${1:-} == --crop ]]; then
  shift
  .venv/bin/python tools/py/crop.py "${D}_crop.png" 4 "$@"
  shift 4
fi
T=$(IFS=,; echo "$*")
node tools/render.mjs stills --times "$T" --out "$D" 2>&1 | sed '/^tmp_out\//d; /GL Driver/d'
.venv/bin/python tools/py/seq.py bad_apple_original.mp4 "$D" "$D.png" "$@"
.venv/bin/python tools/py/diff.py "$D" "${D}_diff.png" "$@"
