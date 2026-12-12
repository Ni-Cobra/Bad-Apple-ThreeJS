# Production workflow

One director owns the entire film. The only other role is a fresh independent reviewer at sequence
acceptance. Start with [setup](../README.md#setup) and [the diagnostics](TOOLS.md). Use short renders
while iterating. Reserve full-film builds for integration and final delivery.

## Plan the film once

1. Watch the entire supplied film with its soundtrack. Survey at 2–4 fps for recurring characters,
   props, camera paths, musical accents, inversions and transformations. If AV1 playback fails, use
   `node tools/review.mjs --reference --from 0 --to SECONDS --pad 0` for H.264 with source audio.
2. Plan the common world and camera routes in [STORYBOARD.md](STORYBOARD.md). Label observations
   separately from inferences. Mark ambiguities for testing. Keep global planning at this level.
3. Divide the target at natural handoffs, usually every 3–8 seconds. Keep a gesture intact. A
   sequence can span several camera shots. Enter contiguous **[first, end)** frame ranges at 30 fps
   in [sequences.json](sequences.json), starting at zero. Use the frame count printed by
   `node tools/validate.mjs --status` for the final end. Plan shared registration and isolate
   shot modules before accepting the first sequence. See [the manifest example](TOOLS.md#sequence-plan).
4. Run `node tools/validate.mjs --status`. Work on the earliest unaccepted or stale sequence.
   Repeat this on resume. Read its record, STATUS and adjoining storyboard entries before editing.

## Finish one sequence before advancing

Use the sequence id from the plan in place of `opening` below. Include one second before and after
the sequence where available. Each sequence owns the transition **into** it. Preview the outgoing
pose and motion now, then check the handoff again with the next performance in place.

### 1. Read and measure

```bash
node tools/validate.mjs --sequence opening --reference
```

Watch the source clip at normal speed with sound. Inspect the 3 fps survey, 15 fps performance
sheets and all 30 frames per second around each contact, release, whip, transformation or ambiguity.
Use full-resolution crops for fingers and small props. Sampled frames alone cannot establish rhythm.

Before posing the world, record the source reading in the storyboard and the plan's
`interpretation`. Identify the visible actors, facing, active limbs and props. Measure head and
body proportions, projected sizes, extreme points, angles, positions and frame numbers. Locate the
anticipation, accent, hold and recovery. Trace what moves relative to what. Separate camera travel
from actor or prop travel. Describe the silhouette entering and leaving the sequence.

Where depth or facing is uncertain, block at least two plausible readings and compare overlap,
relative scale and trajectories against the source. Keep the best-supported reading and document
why. Resolve routine choices independently. Ask only about a material ambiguity that cannot be
settled from evidence, and continue independent work in the meantime.

### 2. Block and resolve staging

Block the current sequence on jointed 3D stand-ins. Place cameras and actors physically in the planned
world. Check scale, room to move, visible and hidden contacts, and continuity with the preceding
sequence. Use `node tools/validate.mjs --sequence opening --draft` for rapid comparisons. Reconsider
the action itself when a pose or path cannot account for the source. Resolve this before detailing.

### 3. Model and perform

Replace every stand-in. Give each character distinct proportions, anatomy, profile, hair, clothes
and accessories. Inspect front, back and both sides of each turntable in shaded views, including
normally hidden limbs. Recheck the film silhouette after changing proportions.

Follow [ADVICE.md](ADVICE.md). Animate weight transfer, planted feet, gaze, torso, shoulders, elbows,
wrists, fingers, hair and cloth on independent curves. Check approach, contact, hold and release
with probes. Inspect screen positions and world depth. Compare the projected outgoing and incoming
motion on both sides of the join, including the first and last shutter samples.

### 4. Compare, diagnose and refine

```bash
node tools/validate.mjs --sequence opening
```

Review the synchronized normal-speed comparison with sound, then the quarter-speed replay,
witness and difference panels, paired frames and diagnostics. Inspect the entire sequence and
its joins. When a viewer samples sparsely, use narrower windows and every-frame sheets. Keep an
honest record of playback limitations. Never claim a playback or inspection you could not perform.

- Name each discrepancy before trying a fix. Check interpretation, timing, framing, proportions,
  poses and secondary motion. Inspect faces, hands and small props even when agreement is high.
- Investigate every sequence below **0.85 mean**, every rolling 15-frame window below **0.80**,
  excess jumps, missing or invented motion, and regressions. Use foreground IoU, edge distance,
  speed, direction, motion error, lag and region measurements to locate causes. These are alerts,
  not reasons to flatten a model, force a camera or suppress a correct gesture.
- Change one cause at a time. Compare on identical bounds and quality against the previous take
  and the best accepted take. Recheck at production blur and normal speed. Keep a perceptual gain
  that costs a little agreement only with a specific comparison and explanation.
- Repeat until the performance and joins are convincing. Do the director's own cleanup first.
  A completed timeline is no reason to defer a fix to a future run.

### Independent review

Follow [AGENTS.md](../AGENTS.md#one-independent-reviewer). Use **one fresh reviewer** for this
sequence, with no inherited production discussion. Send these two briefs in order. Supply only
the specified media and the actual time mapping printed by validation.

> First watch `reference.mp4` with sound. Independently describe the action and transitions.
> Identify facing, active limbs, props, camera movement, holds, accents and uncertainties by
> source time. Return your reading before seeing the recreation. Use only the supplied clips.
> Do not read project files, run renders, edit files or delegate.

> Now compare `comparison.mp4` at normal speed with audio and `slow.mp4` at quarter speed.
> Report timestamped findings in severity order. For each, describe what the source shows, what
> the render does and why the difference matters. Check interpretation, silhouette, missing or
> invented action, weight, timing, camera and both transitions. Flag any review limitations.

Record findings in `issues` and STATUS. Investigate independently. Fix significant issues, rerender
and recheck. Retain the reasons for any rejected criticism. Get another fresh critique after a
substantial restaging when warranted. Avoid spawning a reviewer after every small edit.

### 5. Accept and save

Fill the generated `assessment.json` for the **current full-quality revision**. The director owns
the decision. Describe actual evidence for each field.

- [ ] `sourceAndStaging` cites the source frames, action reading and staging chosen.
- [ ] `modelsAndTurntables` identifies the models and all sides inspected. No stand-ins remain.
- [ ] `motionAndAudio` records playback ranges, rhythm, holds and follow-through.
- [ ] `contacts` gives measured probe results across grips, releases and planted feet.
- [ ] `joinsAndWitness` covers camera continuity, pose, scale, velocity, depth, palette and blur.
- [ ] `independentReview` records the independent reading and timestamped critique.
- [ ] `resolution` identifies fixes, retests and reasoned decisions on disputed findings.
- [ ] When present, `investigation` explains each flagged interval, regression and any perceptual
      tradeoff. Cite detailed notes in STATUS for long lists.

For a genuinely inapplicable item, explain why. Leave unresolved defects in `issues`. When the
evidence supports acceptance, set `directorDecision` to `accept` and run

```bash
node tools/validate.mjs --sequence opening --accept
node tools/validate.mjs --status
```

This saves the evidence and pins the director's best accepted take. Commit the sequence, manifest,
storyboard and status. Revalidate each affected sequence after changing a shared rig, prop, shot
or engine file. Check the incoming and outgoing handoffs again. Preserve the earlier accepted
comparison until you have verified the replacement.

## Integrate and deliver

1. At milestones, review connected sequences at full quality, check the witness, probe contacts
   and test deterministic seeking by interleaving reverse seeks and witness frames.
2. Run `node tools/validate.mjs --check`. Resolve missing frames, stale decisions, unfinished
   reviews and open issues. This is the gate for final sign-off. Preview builds remain available.
3. Run `./make_video.sh "TITLE"` without a time limit and then `node tools/validate.mjs --delivery`.
   Inspect the entire comparison at normal speed with audio through the last frame. Check the
   witness and every join, especially where neighboring sequences were revised independently.
4. Aim for **0.90 mean and 0.90 median**. Reopen weak sequences and investigate regressions even
   if the overall score meets the benchmark. Fix unintended pops and known material discrepancies.
   Repeat the affected reviews and rebuild. Document the final revision, full score, weakest
   seconds, actual review coverage, limitations and rejected experiments in [STATUS.md](STATUS.md).
   Save the final milestone. Never report a partial pass or an unreviewed export as accepted.
