# Production workflow

Start with [setup](../README.md#setup). Run the draft example there and open the resulting MP4.
A blank render is expected on a fresh checkout. See [TOOLS.md](TOOLS.md) for options.

## 1. Direct the film

Watch the source with its soundtrack. Survey the whole film for recurring characters, camera paths,
musical accents and transitions, then revisit individual passages in context. Record the world layout,
shot boundaries and proposed staging in [STORYBOARD.md](STORYBOARD.md). Separate observations from
inferences about depth or facing. Follow the most literal supported reading. Ask about unresolved choices
that would materially change the production and continue independent work.

Use the available video viewer with audio when supported. If the original fails to decode, make a short
compatible copy with `node tools/review.mjs --reference --from 10 --to 12`. Check the printed start time.
If the viewer samples sparsely, revisit a narrower window at higher fps. Use slow playback for a fast gesture.
When video is unavailable, use sheet.py for reference poses and pairsheet.sh for matching sequences,
increasing to 30 fps around critical events. Record any limits on visual or musical review.

## 2. Block a continuous sequence

Use simple jointed volumes and rough props in the persistent world. Stage camera paths, entrances, exits,
key poses, handoffs and palette changes across the sequence. Include neighboring shots in playback.
Check the draft with audio and the witness camera. Resolve ambiguous staging before detailing geometry.

## 3. Model

Measure proportions in clear poses from multiple angles. Replace stand-ins with finished rigged characters,
clothes, hair, hands and props. Register turntables and inspect every side in the shaded view. Check the
film silhouette again after changing proportions.

## 4. Animate

Build overlapping performance curves, contacts, cloth and secondary motion. Watch the original and render
together at normal speed. Check weight, anticipation, follow-through, deliberate holds and musical accents.
Replay a difficult event slowly, then check exact frames or joint positions where needed. See [ADVICE.md](ADVICE.md).

## 5. Match and refine

State the discrepancy before tuning. Use a short comparison with `--metrics` to locate timing and shape
errors. Choose the diagnostic that tests the suspected cause. Check framing before remodeling. Compare
revisions with `--against previous` on the same range and quality. Recheck affected transitions at normal
speed. Keep a perceptual improvement that costs a little agreement when the tradeoff is clear and documented.

## 6. Review and deliver

At sequence milestones, watch connected shots at full quality, check witness views, probe contacts and
review score regressions. Re-render a few instants in a different order to check determinism. Record
reviewed ranges, evidence, issues and rejected experiments in [STATUS.md](STATUS.md). Save a commit at
each production milestone. Use partial renders while iterating and full passes at integration milestones.

Run `./make_video.sh "TITLE"` for final delivery. Verify frame count against the source video stream,
check the soundtrack and last frame, and watch the continuous result. Report mean, median and weakest
seconds from the final score. Resolve remaining blocking models and unintended pops before sign-off.
