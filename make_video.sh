#!/usr/bin/env bash
# Make the deliverable video: deliverable/bad_apple_3d.mp4 (1920x1080, with the original's soundtrack).
# The original and the Three.js recreation side by side, the behind-the-scenes view and the running score below.
#
#   ./make_video.sh "Your title"             render both passes, score them and compose the video
#   ./make_video.sh "Your title" --reuse     reuse verified assembled passes when current
#   ./make_video.sh --to 30 "Your title"     the first 30 seconds (default is the whole source video)
#
#   ./make_video.sh --fresh "Your title"    regenerate both passes, ignoring cached ranges
# The title goes under "recreated in 3D with Three.js" (for example the credits); it may be left out.
# Renders take several minutes: both passes run at the same time on the CPU. Intermediate files go in tmp_out/.
set -euo pipefail
cd "$(dirname "$0")"

TO=""
TITLE=""
BUILD=()
while [ $# -gt 0 ]; do
  case "$1" in
    --reuse|--fresh) BUILD+=("$1") ;;
    --to) TO=$2; shift ;;
    --title) TITLE=$2; shift ;;
    -h|--help) sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'; exit 0 ;;
    -*) echo "unknown option: $1 (see --help)" >&2; exit 1 ;;
    *) TITLE=$1 ;;
  esac
  shift
done

say() { printf '\033[1m%s\033[0m\n' "$*"; }
die() { printf '\033[31m%s\033[0m\n' "$*" >&2; exit 1; }

# ---- prerequisites (installs what is local and missing, explains the rest) ----
command -v node >/dev/null || die "Node.js is missing: install Node 22 (https://nodejs.org)."
command -v ffmpeg >/dev/null || die "ffmpeg is missing: install it (for example 'sudo apt install ffmpeg') and make sure it is on PATH."
if [ ! -d node_modules/three ] || [ ! -d node_modules/playwright ]; then
  say "Installing the npm packages..."; npm install
fi
if ! node -e "require('fs').accessSync(require('playwright').chromium.executablePath())" 2>/dev/null; then
  say "Installing headless Chromium..."; npx playwright install chromium
fi
if ! .venv/bin/python -c "import numpy, PIL" 2>/dev/null; then
  say "Creating the Python environment (.venv with numpy and pillow)..."
  python3 -m venv .venv && .venv/bin/pip install --quiet numpy pillow \
    || die "Could not create .venv; see README.md, Setup."
fi
[ -f bad_apple_original.mp4 ] || die "bad_apple_original.mp4 is missing (the original video: comparison and soundtrack). Fetch it with:
  .venv/bin/pip install yt-dlp && .venv/bin/yt-dlp -f 230+140 --merge-output-format mp4 -o bad_apple_original.mp4 https://www.youtube.com/watch?v=FtutLA63Cp8"

TO=$(node tools/span.mjs ${TO:+"$TO"})
mkdir -p tmp_out deliverable

# ---- build and verify both passes before replacing the previous delivery ----
node tools/build.mjs --to "$TO" "${BUILD[@]}"

say "Composing the video${TITLE:+ with the title \"$TITLE\"}..."
OUT=$(mktemp -d tmp_out/compose.XXXXXXXX)
trap 'rm -rf "$OUT"' EXIT
tools/compose.sh tmp_out/final.mp4 tmp_out/bts.mp4 "$TO" "$OUT" "$TITLE"
node tools/build.mjs --to "$TO" --output "$OUT"
mv "$OUT/bad_apple_3d.mp4" deliverable/
mv "$OUT/score.csv" deliverable/
mv "$OUT/delivery.json" tmp_out/
say "Done: deliverable/bad_apple_3d.mp4"
