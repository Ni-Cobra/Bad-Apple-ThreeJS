# Bad Apple!! in Three.js

This checkout starts with an empty Three.js scene. The [kickoff prompt](PROMPT.md) asks one
director to recreate the supplied film in true 3D, finish each sequence in order and get an
independent reading before accepting it.

## What's here

- The [engine](docs/ENGINE.md) provides a persistent world, a shot list, motion curves, modeling
  helpers, a two-tone renderer with motion blur and a witness camera that shows the geometry.
- The [production workflow](docs/WORKFLOW.md) covers source study, staging, animation, independent
  review and sign-off. [Animation advice](docs/ADVICE.md) covers weight, contact and continuity.
- The [review tools](docs/TOOLS.md) generate synchronized clips with sound, paired frames, motion
  diagnostics and comparisons against the best accepted take.
- `./make_video.sh` renders both views, scores every frame and composes a 1920×1080 comparison
  with the soundtrack, witness view and running score.

## Setup

Use Node 22, Python 3, FFmpeg and ffprobe. Run these commands from this checkout.

```bash
npm install && npx playwright install chromium
python3 -m venv .venv && .venv/bin/pip install numpy pillow

if [ ! -f bad_apple_original.mp4 ]; then
  .venv/bin/pip install yt-dlp
  .venv/bin/yt-dlp -f 230+140 --merge-output-format mp4 -o bad_apple_original.mp4 https://www.youtube.com/watch?v=FtutLA63Cp8
fi

node tools/validate.mjs --status
```

If `python3 -m venv` fails for lack of `ensurepip`, use `python3 -m venv --without-pip .venv` and bootstrap pip
with `get-pip.py`.

## Kick off your agent

Give the agent [PROMPT.md](PROMPT.md) and [AGENTS.md](AGENTS.md). The target is the entire supplied
film. Follow [WORKFLOW.md](docs/WORKFLOW.md) to survey the reference and enter the
[frame plan](docs/TOOLS.md#sequence-plan). A blank render is expected until shots are staged.

```bash
node tools/validate.mjs --from 5 --to 7 --reference
node tools/validate.mjs --from 5 --to 7 --draft
./make_video.sh --to 7 "Opening"
```

For final sign-off, verify acceptance, render through the last video frame and check the delivery.

```bash
node tools/validate.mjs --check
./make_video.sh "Full film"
node tools/validate.mjs --delivery
```

Both preview and final builds write `deliverable/bad_apple_3d.mp4` and `deliverable/score.csv`.
Rerun an interrupted command to resume verified chunks. See [build options](docs/TOOLS.md#resume-and-deliver).

## License and credits

The code is under the [MIT license](LICENSE). *Bad Apple!!* is an arrangement by Alstroemeria Records
(feat. nomico) of a song from ZUN's Touhou Project. The shadow-art video is by Anira. The characters belong to
Team Shanghai Alice. The original video is not included in this repository.
