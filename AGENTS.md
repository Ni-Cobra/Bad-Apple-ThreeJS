# Agent guide

[PROMPT.md](PROMPT.md) defines the film, target and acceptance criteria. Follow
[WORKFLOW.md](docs/WORKFLOW.md) for production, [ENGINE.md](docs/ENGINE.md) for architecture,
[ADVICE.md](docs/ADVICE.md) for animation lessons and [TOOLS.md](docs/TOOLS.md) for diagnostics.

## Start here

```bash
# Setup in README.md
node tools/review.mjs --from 5 --to 7 --reference
node tools/review.mjs --from 5 --to 7 --draft --metrics
node tools/review.mjs --from 5 --to 7 --bts
tools/cmp.sh detail 5.2 5.6
node tools/server.mjs 8080
./make_video.sh "TITLE"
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
