# Review and diagnostics

Run commands from the repository root after [setup](../README.md#setup).

## Watch a sequence

```bash
node tools/review.mjs --from 10 --to 11 --reference
node tools/review.mjs --from 10 --to 11 --draft --metrics
node tools/review.mjs --from 10 --to 11 --draft --against previous
node tools/review.mjs --from 10 --to 11 --speed 0.25 --bts --diff
```

The command prints the MP4 path under `tmp_out/review/`. Intervals are in seconds, rounded to the nearest
30 fps frame, end exclusive. Default `--pad 0.5` adds context on each side within the film. Use `--pad 0` for
exact bounds. Convert playback time to film time with `printed start + playback seconds × speed`.

| Option | Effect |
| --- | --- |
| Default | Original on the left, current render on the right, source audio. Each panel is 960×720. |
| `--reference` | Just the source in a portable H.264/AAC clip at 480×360. No browser needed. |
| `--draft` | 320×240 per panel and one render sample. Recheck blur at full quality. |
| `--speed 0.25` | Choose 1, 0.5 or 0.25. Keep every frame and stretch the soundtrack. Use normal speed for musical judgment. |
| `--against previous` | Insert the last distinct cached revision between source and current. Run once before editing with the same padded interval and quality. |
| `--bts` | Append the witness camera after current. |
| `--diff` | Append absolute image difference last. Bright areas disagree. |
| `--metrics` | Print half-second windows and write CSV for the current render at normal speed, including padding. |

The render cache keys include the padded frame range, quality, view and a hash of src/, index.html,
package-lock.json and the renderer. Playback changes reuse the render. Outputs for a given layout and range
are replaced on rerun. Move aside `tmp_out/review/` to reset history after external dependency or asset changes.

## Read the metrics

All values use 160×120 images thresholded at mid-gray. Empty cells or dashes mean insufficient evidence.

- **agreement** is the fraction of matching pixels. **fg_iou** divides foreground intersection by union,
  assuming the smaller source color region is foreground and applying that polarity to both frames.
  Close-ups and wipes can violate this assumption.
- **edge_px** averages nearest contour distances in both directions in Manhattan pixels, capped at 12.
- **ref_motion** and **our_motion** measure the fraction of pixels changing per frame. **motion_error**
  measures disagreement in where change occurred. Cuts and inversions produce large values.
- **lag_frames** searches ±4 frames for the lowest silhouette mismatch with equal sample counts.
  Positive values suggest a late render. Static, ambiguous and badly matched windows may have no estimate.
  Camera offsets can imitate timing errors. Replay before changing keys.

Run `.venv/bin/python tools/py/test_metrics.py` for synthetic timing, hold and polarity checks.

## Precision tools

Everything runs headless (Playwright + Chromium + ffmpeg). Without a GPU, Chromium renders on the CPU: a still
takes about a second, a full pass several minutes.

| Command | What it does |
| --- | --- |
| `node tools/server.mjs 8080` | Browser preview: `/?play` (click for audio), `/?t=9.5`, `/?t=9.5&view=bts`, `/?lab=NAME&t=1` |
| `node tools/render.mjs stills --times 1,2.5 [--view bts] [--query lab=NAME] --out DIR` | Render instants to PNG (`final_<t>.png`) |
| `node tools/render.mjs video --from A --to B [--view bts] --out F.mp4` | Render a span |
| `node tools/render.mjs stills ... --tweak "(f, t, T) => { ... }"` | Render with a change applied after the shot (debugging) |
| `tools/cmp.sh NAME t1 t2 ...` | Targeted stills, an original-over-render strip, a disagreement map, per-frame agreement (`tmp_out/cmp/`) |
| `.venv/bin/python tools/py/pair.py tmp_out/cmp/NAME OUT.png t1 t2` | Large original / render / disagreement triples |
| `.venv/bin/python tools/py/sheet.py OUT.png COLS WIDTH t1 t2 ...` | Labeled contact sheet of the original |
| `tools/cmp.sh NAME --crop x0 y0 x1 y1 t1 t2 ...` | Add a source detail sheet using fractional coordinates |
| `.venv/bin/python tools/py/crop.py OUT.png COLS x0 y0 x1 y1 t1 t2 ...` | Crops of the original at full resolution |
| `.venv/bin/python tools/py/blob.py black\|white [--roi ...] [--render DIR] t1 t2 ...` | Measure the ink blob: centroid, box, area, principal axis |
| `node tools/probe.mjs --times 3,3.1 --expr "f.camera.position.toArray()"` | Evaluate an expression on the posed world |
| `node tools/tune.mjs --times 3,3.5 --look [--space NAME] --search "x=..,y=..,z=..,tx=..,ty=..,tz=.."` | Solve a camera key against the original (coordinate descent). A single-time solve prints a normalized camera key |
| `node tools/tune.mjs --times ... --grid "dx=-0.1,0,0.1" --tweak "(f, t, p, T) => ..."` | Grid search over any tweak |
| `.venv/bin/python tools/py/camkey.py T '{"x":..}'` | A solved camera as a key line (target moved to 1 m) |
| `tools/pairsheet.sh RENDER.mp4 T0 START DUR FPS OUT.png` | Full-rate motion sheet, original next to ours |
| `.venv/bin/python tools/py/tip.py RENDER.mp4 T0 START END` | Track a limb's extreme point, original vs ours |
| `node tools/motion.mjs --char NAME --joints a,b --from A --to B` | Joint speed and acceleration peaks (`--char camera` for the camera) |
| `.venv/bin/python tools/py/seg.py A B R1.mp4 T01 [R2.mp4 T02]` | A/B agreement per 0.1 s of partial renders |
| `.venv/bin/python tools/py/pops.py ORIG.mp4 RENDER.mp4 DUR` | Frame-to-frame jumps the original doesn't have |
| `.venv/bin/python tools/py/score.py bad_apple_original.mp4 F.mp4 DUR [OUT.csv]` | Per-frame agreement, per-second bars |
| `./make_video.sh [--to SECONDS] "TITLE"` | **The deliverable:** both passes, score, compose into `deliverable/bad_apple_3d.mp4` |

The second argument of `pairsheet.sh`, `tip.py` and `seg.py` is the film time of the render's first frame: 0 for a
full render, or the `--from` of a partial one.

**Reading a disagreement map:** gray = dark in both, red = dark only in the original, blue = dark only in ours.
In white-on-black passages "dark" is the background, so the colors swap meaning. A red band on one side and a blue
band on the other is a framing offset: fix the camera before the model.

## The score

`score.py` decodes both videos at 160×120 grayscale and counts the pixels on the same side of mid-gray, per
frame. It is a good guide to framing and timing, and blind to small details (a face, fingers, a bite mark), to
whether a shape is the right *thing*, and to how motion feels. Treat it as one signal among the strips, the
turntables and motion review.
