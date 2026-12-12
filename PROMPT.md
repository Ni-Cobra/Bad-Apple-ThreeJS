# Kickoff prompt

**TARGET: the entire supplied `bad_apple_original.mp4`, from 0:00 through its final frame.**

**One-shot production.** Make the best film you can in this run. Work autonomously through the entire
target in chronological order. Spend the time needed on interpretation, performance and retakes.
Finishing the timeline or exporting a playable MP4 is a milestone. Keep working while significant
visual or motion defects can be resolved.

---

You are recreating the *Bad Apple!!* shadow-art music video in **true 3D** with Three.js, in this repository, for
the span given by TARGET above. The engine, tools and delivery pipeline are ready; the starting scene is empty. Every
character, prop, camera move and transition in that span is yours to model, stage and animate.

The finished film must be a real 3D production: a world of modeled, rigged characters filmed by a moving
camera, whose two-tone render matches the original's silhouettes, motion and timing, and which looks right from
any other angle too.

## Non-negotiable: true 3D, no shortcuts

1. **Every character is a full 3D model**: head, face profile, hair, torso, arms with hands and fingers, legs and
   feet, clothes and accessories, built as volumes (lathes, lofts, capsules, strands, cloth) on a jointed skeleton
   and animated through that skeleton. It must read as that character from every side, including sides the film
   never shows. The behind-the-scenes view and a `?lab=` turntable of each character are how this gets checked.
2. **Props, scenery and effects are 3D objects too**, placed in one persistent world. Framing comes from where
   the camera and the actors actually are.
3. **Nothing from the original goes into the scene.** No frames, pixels, masks, traced outlines or textures from
   the video; no 2D planes, sprites or billboards cut to a silhouette's shape; no extruded outlines; no
   screen-space overlays that draw shapes; no per-frame deformation of geometry to fit the original's mask. A
   genuinely thin object (a blade, a petal, a sheet of paper) may be a thin mesh, modeled, not traced.
4. **The original is a reference only.** Watch it, measure it (positions, sizes, angles, timings) and score
   against it. Measurements enter the code as numbers (a camera key, a timing, a proportion), never as images.
5. **The score is a guide, not the goal.** Don't game it with absurd cameras, shapes that only work from one
   angle or blobs standing in for characters. The right character at 0.88 beats an unrecognizable one at 0.95.
6. **Build it yourself.** Don't look for other recreations of this video, and don't read other branches of this
   repository.

## What to deliver

- Every beat of the TARGET span, in the original's order and timing: each character and prop, each camera move,
  palette inversion and transition.
- Motion that flows: performances on motion curves, with musical accents, deliberate holds and abrupt moves where the source calls for them.
- `./make_video.sh "TITLE"` builds `deliverable/bad_apple_3d.mp4`: the original and
  yours side by side, the behind-the-scenes view and the running score. The default end comes from the source video stream. Use `--to SECONDS` for a partial build.
- `docs/STORYBOARD.md`: the world layout (where everyone is in one world) and a beat table: time, what the
  original shows, how you stage it in 3D.
- `docs/STATUS.md`: the latest full-pass score (mean, median, the weakest seconds), known issues, and the
  experiments you rejected and why.
- [docs/sequences.json](docs/sequences.json) with a contiguous frame plan, interpretation, dependencies,
  measurements, review findings, remaining issues and the accepted version of every sequence.

## Production and acceptance

Follow [the workflow](docs/WORKFLOW.md) and [agent guide](AGENTS.md). Survey the whole source with
sound and plan one world. Then finish **one continuous sequence at a time**, usually 3–8 seconds,
with about a second of context on both sides. Choose natural handoffs. Study, measure, block, model,
animate, compare, refine and accept that sequence before building the next. Use temporary articulated
stand-ins only during blocking. Revisit earlier sequences affected by shared changes.

Read the source independently before posing it. Check the overview at 2–4 fps, each performance
at 10–15 fps and contacts, transformations, whips and ambiguous action at all 30 fps. Use continuous
normal-speed comparisons with audio for timing. Test plausible alternatives in 3D when depth,
facing or camera motion is ambiguous.

Aim for **at least 0.90 mean and 0.90 median agreement** over the film. Revisit every sequence below
0.85 mean and investigate every half-second below 0.80. Check foreground overlap, edges, motion,
small features and visual identity even at high agreement. Document perceptual tradeoffs with evidence.
An incorrect action, character, cut or camera move still requires a fix regardless of score.

You are the sole director and implementer. After your own refinement, use **one fresh independent
reviewer** per sequence as specified in [AGENTS.md](AGENTS.md). Resolve significant findings, retest,
then record acceptance. Limit the team to one active reviewer. Retain responsibility for the result.

Before sign-off, verify the entire plan, the modeled cast from all sides, contacts, transitions, shared
asset regressions and continuous motion. Build and review the complete comparison with sound through
the last frame. Run the final checks in the workflow. Record actual review coverage, limitations,
full scores and rejected experiments in STATUS. Keep iterating on known fixable problems.
