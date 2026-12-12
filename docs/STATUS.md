# Production status

The tracked scene is empty. No production sequence has been accepted or scored.
Existing local render files may come from another revision. Regenerate passes before delivery.

## Resume here

Survey the complete reference and plan the world layout. The sample observations in STORYBOARD.md
cover only three short windows. The source contains 6,572 video frames at 30 fps. Use
`node tools/validate.mjs --status` to find the earliest open sequence in [the plan](sequences.json).
Keep open issues there until resolved. Record the current task and next check here at each milestone.

## Review log

| Sequence, frames and revision | Playback ranges, speeds, audio and limits | Turntables, contacts, witness and joins | Independent reading and timestamped findings | Changes, retests and decision |
| --- | --- | --- | --- | --- |

## Investigations and rejected experiments

| Frames and concern | Evidence and alternatives tested | Effect on action, silhouette, motion and score | Decision and reason |
| --- | --- | --- | --- |

## Full-pass results

Use `node tools/validate.mjs --delivery` after the complete build. Record the latest full pass
separately from previews, including any regression from accepted sequences.

| Revision | Frames and audio | Mean and median | Weakest seconds and causes | Continuous playback and final frame | Limitations and remaining issues |
| --- | --- | --- | --- | --- | --- |
