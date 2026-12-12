# Animation lessons

## Read the action

Watch at normal speed with audio before placing keys. Listen for the accent, then find the anticipation,
peak and recovery. Measure phase and depth for each character. A shared tempo can support different offsets.
Replay with context to distinguish a moving camera from a falling prop. A silhouette can still hide facing
or depth. Use overlap, changing size and tracked extremes as evidence. Preserve the source's cuts,
inversions, still poses and abrupt whips. Avoid adding gestures to fill quiet moments.

For a handoff, track the head, active wrist, object and a stable background point together.
Mark the last frame of contact, the first free frame and the direction of travel. If a silhouette
could indicate either hand, try both poses. Check which elbow can reach the grip and which
overlaps the torso on the way in and out. Match the whole path before refining a single pose.

## Stage and measure

- Align framing first. Opposite red and blue bands on a still comparison suggest translation.
  Compare head height, sleeve widths and skirt profile against clear source poses.
- Establish body proportions across several views. Locate shoulders, hips, knees, heels and the
  supporting foot under the costume. Turn the model around to check its facial profile, hair
  volume, garment thickness, finger separation and hidden joints. Retest the silhouette in motion.
- Constrain a camera solve to the observed move, such as a level dolly or an orbit. Recheck after pose
  changes. An unconstrained solver can improve agreement by jumping from eye level to the floor.
- In tracking shots, measure apparent size and screen position to infer distance and aim.
  Probe camera position and orientation on both sides of continuous shot boundaries.
- Check invisible depth in the witness view. A hand can travel half a meter toward the lens while
  its projection looks almost stationary. Keep depth on a smooth path.

## Give the performance weight

- Key extremes and breakdowns with `flow()`. Easing every key introduces repeated stops. Preserve true
  holds when the source freezes. During a moving hold, allow the affected parts to settle independently.
- Offset gaze, shoulders, elbows and wrists according to the observed action. Let sleeves and hair trail.
  Taper hair strands, sweep skirts and sleeves as surfaces, and derive wind and gravity from film time.
- Put weight over the supporting leg before a step. Keep the planted heel or toe fixed in world
  space until its release. Probe that point throughout the hold. Check the pelvis arc and the
  swing foot's clearance in the witness camera. Avoid foot sliding masked by a camera move.
- For free movement, bake IK-authored poses into rotations before interpolating. Maintain elbow bend
  direction. For a held prop, animate the prop on one curve and solve the hands onto it every frame.
  Probe contact error in world units across the grip, including approach and release.
- Check speed and acceleration peaks against the original before smoothing. Inspect the body and camera
  separately when a sudden movement has no clear cause.
- Plot the screen path of a fingertip or prop through each accent. Compare direction, speed and
  spacing on either side of the peak. A good match at two extremes can conceal a wrong arc, a
  reversed gesture or a full stop between them.

## Make transitions continuous

Match projected pose, grip, scale and velocity at a handoff. Check the camera origin, aim, roll and
field of view before and after the boundary. Keep a continuous source move continuous. When the source
calls for a swap, place it between frames to avoid a doubled outline.
For transformations, scale, deform or exchange modeled volumes where the staging conceals the change.
Recheck at delivery blur settings. A single draft sample can hide a sub-frame overlap.

Use the score to locate discrepancies. Watch faces, fingers and small props closely even when agreement
is high. Write down what an experiment improved, what it harmed and why you kept or rejected it.
