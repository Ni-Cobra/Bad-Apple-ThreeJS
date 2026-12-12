#!/usr/bin/env bash
# End-to-end test in a disposable checkout with a synthetic 33-frame reference.
set -euo pipefail
cd "$(dirname "$0")/.."
mkdir -p tmp_out
root="$PWD"
testdir=$(mktemp -d "$root/tmp_out/workflow-test.XXXXXXXX")
trap 'rm -rf "$testdir"' EXIT
cp -R src docs tools index.html make_video.sh package*.json "$testdir/"
ln -s "$root"/{node_modules,.venv} "$testdir/"
cd "$testdir"
ffmpeg -v error -f lavfi -i testsrc2=size=480x360:rate=30:duration=1.1 \
  -f lavfi -i sine=duration=1.1 -c:v libx264 -c:a aac bad_apple_original.mp4
touch src/first.js src/last.js
cat >docs/sequences.json <<'JSON'
{"fps":30,"sequences":[
  {"id":"start","first":0,"end":16,"dependencies":["src/first.js"],"issues":[],"interpretation":"test"},
  {"id":"end","first":16,"end":33,"dependencies":["src/last.js"],"issues":[],"interpretation":"test"}
]}
JSON
validate() { node tools/validate.mjs "$@"; }
reject() {
  if "$@" >failure.log 2>&1; then echo "Unexpected success for $*"; exit 1; fi
  cat failure.log
}
# Synthetic decisions exercise the state machine in this throwaway directory only.
fixture() {
  node --input-type=module - "$1" <<'JS'
import fs from 'node:fs';
import { read, write, manifest } from './tools/production.mjs';
const dir = read(manifest).sequences.find(s => s.id === process.argv[2]).latest.dir;
const file = dir + '/assessment.json';
const draft = read(file);
for (const k in draft) if (!draft[k]) draft[k] = 'test fixture';
draft.directorDecision = 'accept';
write(file, draft);
if (!fs.existsSync(dir + '/motion.csv')) throw new Error('No motion diagnostics');
JS
}
reject validate --check
validate --from 0 --to 0.3 --pad 0 --draft --region hand=.25,.1,.75,.9
validate --sequence start --reference
validate --sequence start
reject validate --sequence start --accept
grep -q 'Missing review evidence' failure.log
fixture start
page=$(echo tmp_out/validation/0-16-full-*/pairs-00020.png)
mv "$page" page.png
reject validate --sequence start --accept
grep -q 'pairs-00020.png' failure.log
mv page.png "$page"
validate --sequence start --accept
validate --sequence end
fixture end
validate --sequence end --accept
validate --check
node tools/review.mjs --from 0 --to 1.1 --pad 0 --against best
export BA_CHUNK_FRAMES=16
./make_video.sh Test
validate --delivery
cp deliverable/score.csv original.csv
echo '#' >>deliverable/score.csv
reject validate --delivery
grep -q 'Rebuild the current' failure.log
mv original.csv deliverable/score.csv
# One-frame tail, resume from an invalid chunk, and no reuse of stale full passes.
tailfile=$(echo tmp_out/review/cache/32-33-*-final.mp4)
other=$(echo tmp_out/review/cache/0-16-*-final.mp4)
before=$(stat -c '%y' "$other")
printf 'broken' > "$tailfile"
node tools/build.mjs
test "$(stat -c '%y' "$other")" = "$before"
test "$(ffprobe -v error -show_entries stream=nb_frames -of csv=p=0 "$tailfile")" = 1
echo '// fixture edit' >>src/last.js
validate --status | grep 'end .*stale'
reject validate --check
reject validate --sequence end --accept
node tools/build.mjs --reuse
test "$(stat -c '%y' "$other")" = "$before"
test "$(find tmp_out/review/cache -name '16-32-*-final.mp4' | wc -l)" = 2
validate --sequence end
test -n "$(find tmp_out/validation -name against-best.mp4 -print -quit)"
echo '// global edit' >>src/film.js
validate --status | grep 'start .*stale'
reject validate --sequence end --accept
grep -q 'Resolve start first' failure.log
echo 'Workflow smoke test passed'
