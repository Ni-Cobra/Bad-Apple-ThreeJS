# Agent guide

[PROMPT.md](PROMPT.md) defines the film, target and acceptance criteria. Follow
[WORKFLOW.md](docs/WORKFLOW.md) for production, [ENGINE.md](docs/ENGINE.md) for architecture,
[ADVICE.md](docs/ADVICE.md) for animation lessons and [TOOLS.md](docs/TOOLS.md) for diagnostics.

## Production order

- Direct the whole film once. Work chronologically in natural sequences of roughly 3–8 s.
  Finish the current sequence before starting the next. Own its incoming join and preview both sides.
- On startup or after context loss, read [the plan](docs/sequences.json), STORYBOARD and STATUS.
  Run `node tools/validate.mjs --status`. Resolve the earliest open or stale sequence first.
- Follow the [sequence loop and acceptance checklist](docs/WORKFLOW.md). Use one-second handles,
  full-rate critical frames and normal-speed playback with sound. Compare against the accepted take.
  No score, completed timeline or successful export alone establishes visual quality.
- Keep the measured plan, dependencies, open issues and review decisions current. Save a commit at
  each production milestone. Keep generated evidence in `tmp_out/` and commit the text record only.

## One independent reviewer

For film production, the main agent owns direction, all edits, rendering, integration and acceptance.
**Before accepting each sequence**, after your own refinement, spawn one fresh, read-only reviewer
with a clean context. Use `fork_turns="none"` where supported. Do not divide implementation among
agents. Have at most one reviewer active. This instruction applies to film acceptance, not repository
maintenance or diagnostic tests.

1. Give the reviewer just the source clip, time mapping and a neutral brief. Ask for an independent
   reading of the action, facing, camera, contact and musical cues. Withhold the implementation,
   storyboard, director's explanation, prior criticism and scores. Ask them to avoid repository
   inspection and file edits.
2. After that reading, give the **same reviewer** the synchronized comparison and slow clip.
   Ask for timestamped findings ranked by severity across interpretation, silhouette, missing
   action, performance, camera and transitions. Use the [brief](docs/WORKFLOW.md#independent-review).
3. Investigate the critique. Fix material defects and repeat comparisons. Request a fresh review
   after substantial changes when warranted. No reviewer is needed for routine iterations.
   Record the critique and your decisions. If independent review is unavailable, state the gap
   honestly and keep improving the work. Never substitute a self-review for independent evidence.

## Start here

```bash
# Setup in README.md
node tools/validate.mjs --status
node tools/validate.mjs --from 5 --to 7 --reference
node tools/validate.mjs --from 5 --to 7 --draft
node tools/server.mjs 8080
```

## Invariants

- Pose the world as a pure function of time. Reset animated visibility, scale and materials on every frame.
- Register top-level objects with `film.add()` in src/film.js. Shots show what they use. Look up shots by name.
- Put instantaneous inversions in `CUTS` between frames to keep motion blur inside one palette.
- Use independent `flow()` tracks. Keep a consistent IK or FK representation throughout a gesture.
  Verify exact contacts with IK and tools/probe.mjs.
- Give every character a turntable in src/shots/labs.js and inspect all sides.
- Keep docs/STORYBOARD.md and docs/STATUS.md current. Keep renders in tmp_out/ and delivery in deliverable/.
  Never commit media, the source film or .venv.
- Use ES modules, two spaces, semicolons, single quotes and camelCase. Python uses four spaces and snake_case.
