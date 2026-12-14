# First movement

## Final delivery · 0:00–1:11

**Mean agreement 0.92000, median 0.92474** across all 2,130 frames. Revision `bb83f31` ends on the turning petal at frame 2129. The [comparison](../deliverable/bad_apple_3d.mp4) includes the original, the Three.js camera, a shaded view of the set, the running score and the source soundtrack. The [frame scores](../deliverable/score.csv) are rounded to four decimal places. The figures here use unrounded agreement from the two video passes at 160 × 120.

| Sequence | Mean | Median | Foreground IoU |
|---|---:|---:|---:|
| Orbit | .94668 | .93925 | .80255 |
| Offering | .93263 | .92318 | .78344 |
| Flight | .90759 | .91984 | .65639 |
| Tower | .94262 | .94167 | .63591 |
| Gesture | .93146 | .94479 | .73440 |
| Tea | .89978 | .90458 | .68255 |
| Clock | .94840 | .95771 | .64783 |
| Crystal | .86845 | .86115 | .67659 |
| Garden | .87989 | .87964 | .58074 |
| Petal | .93388 | .93094 | .82045 |

Every sequence exceeded .85 mean. The lowest rolling half second was **.800118 at frames 459–473**, during the fast pan from the catch to the broom. The spacing between the fruit, arm and bristles changes faster here. I retained the physical grip and the full excursion to the bristles. No rolling half second fell below .80. The delivery check found no regressions against the accepted sequences.

### Weakest one-second intervals

| Start | Mean | What differs |
|---|---:|---|
| 0:39 | .8305 | Remilia turns earlier. Her thumb and elbow sit lower during the cup extension. |
| 0:17 | .8317 | The hat and skirt clear the moving arm differently during the rapid pullback. |
| 0:15 | .8377 | The pan after the catch opens sharper gaps around the broom. |
| 1:02 | .8381 | A close flowering bough covers Youmu faster. |
| 0:56 | .8400 | The wrists and pendants settle differently around the inversion. |
| 0:51 | .8457 | The ponytail and wing spread differ as the head leads the turn. |
| 1:03 | .8547 | The bare side of the tree is denser during the move to Yuyuko. |
| 0:52 | .8559 | Less of the far wing shows while the spars align. |
| 0:57 | .8566 | The departing wing crosses a shorter bright sweep with less glow. |
| 0:34 | .8666 | The index clears the face earlier and the hair moves out faster. |

### Verification and review coverage

The full source has 6,572 frames. The explicit endpoint limits the plan, assembly and validation to the commissioned interval [0,2130). The default validator still checks the entire source. These commands passed for this delivery.

```sh
node tools/validate.mjs --check --to 71
BA_JOBS=3 ./make_video.sh --to 71 "First movement"
node tools/validate.mjs --delivery --to 71
```

- The H.264 comparison is 1920 × 1080 at 30 fps. Both video and AAC audio start at zero and end at 71.000 seconds. FFmpeg decoded the entire export without error. The source and export audio correlated at .99794 across 1,704,000 mono samples at 24 kHz with no time offset applied.
- I reviewed the 71 seconds of audio at normal speed in adjacent windows with synchronized views at 1.5 fps. I also checked every frame pair as thumbnails, the nine joins, palette changes, tree crossings and last four frames at larger scale. The thumbnail sheets through 56 s matched the second export exactly. I inspected the two updated sheets through the end again. The viewer supplies discrete images, so I could not verify uninterrupted real-time 30 fps visual playback. The sequence work included 30 fps frame runs for critical actions, slow comparisons and shaded views.
- A fresh independent reviewer read the reference and then compared the performance for each of the ten sequences. The smaller integration corrections used those findings and direct comparisons against the accepted takes. They did not receive another independent review. The [sequence plan](sequences.json) records the source measurements, dependency lists, decisions and remaining differences.
- Inspected all eight actors from the front, back and both sides, plus Yuyuko with the open fan. The local [cast sheet](../tmp_out/compass/cast.png) shows all 36 views. All 59 final interleaved reverse seeks matched. Six JavaScript workflow tests and seven Python metric tests passed.

MP4 SHA-256 `ff7277cdbb64ecf9214574e79d4774f0f1edbaf0c3191ebd5c9027a3c213d515`.

## Production record

The initial survey covered 71 seconds at 2.5 fps with sound. These notes follow production order. The integration checks at the end supersede the earlier provisional joins.

### Orbit · tests

A 52-frame full revolution tested over 105–201 exposes a side face and turns the bow edge-on twice per cycle. The reference keeps two lobes in view. A ±33° additional rotation also brought the sleeves across the skirt at the wrong phase. Chose walking, opposing shoulder yaw and a small camera arc. Added secondary long locks, corrected the opening lens clearance and narrowed the arm gaps. Reimu shaded front, rear and both sides inspected. The left sole measured (0.100,0,−0.673) at 4.30, 4.60 and 4.90 s, the right (−0.100,0,−0.361) at 5.20, 5.60 and 6 s. Nine shuffled checks including witness frames reproduced the image. Full passes now transfer lossless PNG and reuse independently verified core chunks at delivery. An earlier raw transfer test was slower and discarded.

Independent review of e015828f9e3f first read a four-kick orbit, then revised that to alternating obliques. The reviewer flagged stiff parallel sleeves at 2.7–6.73 s, opposite bow tilt, shoulder height, absent collar locks at 1.5–3.3 and spiky cuffs. I tested a full revolution and retained the small arc. The retake changes the phase and lateral travel of both wrists, separates a hanging sleeve from the waist at 112, 140, 168 and 196, rounds and narrows its end, changes the lobes and adds a collar and free side locks. This retains a wider hand gap near the skirt than the original. The next sequence owns the still provisional profile and apple after 201.

### Offering

The first full-size wrist target obscured the nose and the flared sleeve swung to the wrong side of the hand. Tested lower and more forward targets and reversed the cloth lag. Sampled paired thumbnails rose from .917 over 202–440 to .93 around the hold. A camera on +X sees the near left hand without crossing the torso. Frame 201 to 202 camera position changes from (.528,1.223,−2.533) to (.453,1.215,−2.580). The held centre remained 106 mm from the wrist with zero offset from the palm target at 7.30, 8, 9.5, 10.8, 11.86 and 11.90 s. Separation measured 2 mm at 11.901, 115 mm at 11.933. Reverse seeks across 19 frames including the previous take matched.

Independent review of f5095475238c agreed with the gap, lift and vertical beats. At 6.73–7.35 the camera turn compressed, at 7.4–11.9 the face and upper sleeve read rigidly, at 11.9 the fruit left early and the cuff crossed too squarely. The stem was lost at 12.9–13.35 and the shaft was absent before the cut. In the retake the camera orbits directly instead of interpolating the eye across a chord. Added cheek locks, a sharper nod and delayed chin lift, shifted the suspended cuff toward the wrist, lowered the release and shortened the shutter. A depth tumble around the spin axis now brings the stem back at 382–420. Modelled the approaching shaft from frame 436. Finger closure, the bow seen edge-on and fabric lag through 359–361 are approximate.

### Flight

Blocking with knees forward covered the catch. Tucking both feet back and turning the hanging wrist let the fruit read alone. The pan originally stopped short of the brush. Shifted the turnaround behind the seat at 469. A projected bite at 510 measured 182 mm from lip to centre in the first rig. Solved from the moving lip in pelvis space. Probes give 61 mm at 17, 19.3 and 21.43 s and 284 mm at 18.3 s. The apple anchor residual falls from 220 mm at 441 to 50 mm at 443 and zero at 444, with no error through 643. The right palm probe is 18 mm from shaft axis at local Z 335 mm, within the handle. Marisa inspected at all four shaded compass views. Fifteen reverse seeks including 443–444 matched.

Independent review of b5af08dbbd77 found a weak catch and sweep at 14.73–16.1 and the fruit stuck to the upper face through flight, with one leg obscured. In b9e77b304d13 extended the broom through the hold, added the folded apron and bow, spread the feet, reworked camera travel and brought the fruit clear after each nod. The previously weak 453–487 now clears .80 on all rolling windows. The catch grip is simplified in silhouette, the whip still exposes sharper gaps at 460–463 and the hat crown is angular. The gaps at 18.3 and 20 s read more clearly. The stars are understated. Kept the contact over a closer apparent elbow match.

### Tower

The first camera stayed at 158° and held the outstretched arm from the start. Foreshortening left the wrong tower in view and the shaft cut directly behind the dropped core. The 176° alternative kept a nearly frontal forearm. Chose a rear three-quarter view around 165°, bent elbow during the glide and a delayed reach. Travel down and around to 184° during the fall. The hat edge and broom end differ in the push. First aperture of the pinch is small. Probe from stem to index and thumb was 5 and 6 mm at 25.9 s, 5 and 7 mm at 26.30 and 32 and 56 mm at 26.367. Fifteen reverse seeks including 643–644 and 822–823 matched. Diagonal wipe starts 818 and clears by 823. Checked the release and tumble frame by frame in reference and the wipe in draft.

Independent reviewer of c19353e625e4 saw the delayed rush and correct tumble, noted an early core at 23.05, muted bob and trails, weak pinch, intrusion above the hand at 25.55–26.55 and a flash at the right edge at 26.67–26.83. In the retake the hand rests near the torso until the push. I changed the camera elevation and drift, added volumetric trails, set the hat at an angle and articulated the boots. Shortened the roof, changed the pinch spread and elbow bend, put the head higher and adjusted the release vector and fall camera. The right edge is now clear on 800–805 and the fingers part, though they project closer together than the source. Final stem distances at 26.30 and 26.367 s were 6/7 and 36/61 mm. Another fifteen reversed seeks passed.

### Gesture

Read the right-shoulder rectangle as a carried book. A frontal hold with the same book position through profile put an extra rectangle in front of the mouth at 34.1. Tested a 15° azimuth change. Kept an oblique angle close to profile and slid the book down the far side instead. In the first pose the palm probe was 99 mm from the book plane, floating 57 mm off the cover. The left arm now solves the hold in book space. Palm centre (78, −80, 61) mm at 28.5, 29.3, 30.9, 31.9, 32.4, 33.6, 34.45, 34.9 and 35.6 against a 41.5 mm cover offset. Finger approaches the brim without touching the face. Both models inspected at four shaded angles, seventeen scrambled seeks matched. At 853/854 the rolling core match-cuts from the sky to the curled body in the hall. Remilia enters behind the fingers at 1090. Wrist at (19.852,2.538,.532) and arrival mark at (18.665,1.361,−.027) at 1097.

Independent review of 42f548565cd7 identified the book popping up at 28.43, an absent rightward wrist pass at 30.83–31.05, open fingers early at 31.32, low second reach with no chin lift at 32.77–33.90 and a false fringe touch at 34.03–34.13. Five wags timed well, thumb late. In the retake the book rotates with the curl, legs part and the shoes clear a raised hem. Turned toward screen right while the wrist reaches past the book, curled the fingers for the sweep and delayed the palm roll. The second reach now starts earlier, hand and chin rise together, the finger stays clear in the 1017–1026 check. Moved the thumb and wing reveal earlier. At 34.45 s the tip is 207 mm forward of the head joint. Hair and the tiny scalloping around the knuckles remain stylized. The transformation still uses a silhouette match between distinct models.

The subsequent tea analysis changed the entrance at 1090–1097. The low elbows and hidden forearms fit the back of a figure cradling a cup, so I reopened the shared Remilia rig, curved the outer wing supports, reoriented her head bow and used a rear approach. Seven additional reverse seeks passed and both turntables were checked again. The extreme right brim clears the thumb later than in the source.

Updated Remilia once more for the tea performance. Trimmed the back hair above the neck, rounded the wing webs with stitched concave rims and rechecked the four shaded views. Direct full comparison of 1090–1097 with 0e0c8f3e3513 shows only a small edge change to the incoming shape. The preceding core mean changes by −0.000015. The tea handoff now has an actual wing in the outgoing handle.

### Tea

Compared a front view to a rear approach. The rear approach keeps the bent forearms out of view until the turn at 1166. In the first model the long hair reached the puff sleeves, and fan caps on the membranes cut straight across their scallops. Trimmed the back, stitched the curved edges, tuned flap and tilt and checked all four shaded views again. Changed the cup from a palm balance to a side grip. A curl of .63 put fingertips 25–36 mm from centre inside the bowl. With the new grip the four finger tips are 52–61 mm at 39.5 s, and the anchor residual is zero through 1216. It separates by 21 mm at 1217, then 77 mm at 1219. Sixteen reversed and interleaved checks match, including both sides of 1262.5.

Review of a4716ecddd66 confirmed the rear approach and asked for smoother coverage of the hand at 36.57, visible elbows, more individual thumb and wrist action at 39.05–40.8, a lighter pedestal, and a sliver of rim rising at 42.27–42.467. Retained the preceding hand through 1099, dropped the elbows, changed the wrist, finger and thumb tracks, rolled the cup sooner, eased the pedestal curve and spun the fourth rim seam open. The cup now separates 35 and 107 mm at 1217 and 1219, with fingertip radii 51–59 mm on hold. The independent camera and reversed final frames reproduced all eighteen samples. The elbow and thumb remain lower than reference at the end of the extension.

### Clock

Full-rate inspection of 1320–1368 showed outstretched fingers. Discarded the proposed timepiece. Stage Sakuya at (40,0,0), match cut to the overhead skirt at 1322.5. Tested camera azimuth 7°, 25° and 33° on the upright hold. Front-on compressed the wrist into the hair, the middle view made a right angle with the elbow. Used an oblique with a deeper wrist and closer elbow. Four shaded compass views checked, including the lace cap, braids and hanging ties. At 1273/4 camera position is (17.068,−7.961,.732) and (17.040,−8.320,.730). The palm attachment residual is zero through 1472 and .668 m at 1473. Both sole heights read zero. Nineteen reversed and interleaved checks reproduced the frames. One validation terminated before it could record the report. I refined the arm and ran the full check again.

Independent read of 32b90f42bb26 identified the overhead silhouette as arms. The reviewer corrected the direction to counterclockwise in the slow replay. Found too abrupt a reveal at 44.1, narrow overhead shape, reversed elbow levels 46.13–46.70, insufficient arch and wrist lift 46.86–47.7, no change of side of the hip bow at 47.86–48.97, early arm streak and early clearance at 49.10. I widened the skirt, turned palms and spread fingers, opened the arms progressively, revised staging to pass the chest through front view on the second turn and posed the near elbow high with the opposite wrist low on the first. Increased the backward arch and delayed the arm return and camera rush. Reversed seeking then exposed a cup foot whose horizontal position persisted after the new falling debris motion, so I rejected that take.

In 6c3cf4dfe448 all 21 interleaved seeks agreed after constraining the foot to its reset Y axis. Direct pairs against 32b90f42bb26 showed the improved opposite elbows at 1392, wider overhead flare and later exit. The camera overtook the debris too quickly near 1291. Changed the lateral speed and edge-on rotation of the rim, held the camera on the hair a beat longer and checked the same 21 seeks again. The moving shards still separate in a different pattern and the back ties hang straighter. The near hand is higher at 1417, the release strikes on 1472 and the following wrist blurs down a little more quickly.

### Crystal

Camera from (40.722,1.423,9.525) on the isolated prop to (51.131,1.145,−.633) on the distal spar in the first take. Hard shape match, same palette. Seven separately jointed hexagonal pendants on each wing. A level orbit dropped both spars behind the torso at 1583. Kept an 18° rise to see the nearer wing through the crossing. Checked Flandre from four shaded angles. Her first and second wrists rose to .923 and .915 m by 1604 and 1636. Soles stayed at zero. Twenty reverse checks passed.

Reviewer of 4e9f9646693e identified rear to front, immediate inversion at 56.20 and no hand contact at the sweep. Found weak anticipation at 51.55–52.85, a hidden hand, insufficiently cupped hands at 53.23–56.75, early settling of ornaments, small tilt, thick taper at 57.1 and early clearance into the next shot. I independently found the first pendant entering early with a thin edge and too much wing sag through 1697–1723. This interval fell below .80 rolling agreement. In the retake rebuilt the spar tip, delayed its first pendant, tried 30° and 85° head turns against the ponytail position, enlarged and thinned different parts of the arms and changed wrists and fingers. Settle the pendants with staggered damped swings. Lift both wrists in advance of the inversion. Let wings drift back into depth while shoulders come forward. Changed cross sections and travel of the sweep.

An attempted arm follow-through changed an array returned by a curve on hold. Seek checks caught this at 1537, 1578, 1583 and 1589 in b9276ee902a0, so that version was discarded. Copying both wrist vectors before adding their depth offsets restored repeatability. New probes at 1602 and 1628 give .963 m for each raised wrist in turn. At 1685/6 they move together from .914 m to .904 m with both soles on the ground. The camera moves from (50.025,1.270,2.333) to (50.030,1.270,2.324) at the cut. The opening camera shifted to (51.156,1.142,−.635). Retested the shaded turntable.

Direct pairs with 4e9f9646693e at 1503, 1516, 1557, 1583, 1586, 1602, 1628, 1669, 1686, 1700, 1713, 1718, 1722, 1732 and 1738. Retake removes premature first pendant and the low rolling window. Median agreement drops .022 as the arm swings clear and the earrings of the wing keep oscillating. Retained the improved wrist and wing action. The side view still shows less of the far wing and the cue at 1713 is slightly shorter. Final twenty reverse checks matched.

### Garden

Matched the edge over the cut at 1738.5. Eye moves from (50.017,1.166,1.237) to (59.223,1.492,.406). The arm and the bob enter from screen right. I tested a straight push at the tree and an arc around Youmu. The former lost her under a nearly white image at 1881–2. The arc still brought the branches in high. Raised the camera and swung toward the canopy later. The 1880–95 draft now averages .831, with the turn of her shoulders still visible at 1881. I chose an oblique exit so bare branches don't fill the right half of the frame through 1911. The shot cuts to the other side of the tree at 1911.5.

Replaced spaced echoes with a continuous swept mesh fading over about three frames. The 1815–19 swing passes through depth first. Changed a sliding turn to two steps. The left foot lifts .106 m at 1796, the right .065 m at 1814. Both palms on their prop anchors with zero residual at 1739, 1788, 1796, 1802, 1804, 1814, 1819, 1836, 1844, 1860 and 1878. Checked Youmu and Yuyuko shaded all four ways. All seventeen shuffled renders including the cut and arc matched.

Independent reviewer of 74ff8258ae39 found the raised line, overhead spirit, downstroke, clockwise flare, diagonal return and vocal timing convincing. The leg crossover and profile hid the back turn and free arm at 59.42–62.60. The abrupt camera change at 62.67 removed the diagonals before the tree covered them. The big petal was missing and the right figure persisted through the exit. I found the large petal at projected (−246, −39) around 1802. Changed its path through (roughly 109,38) at 1799. The retake shortens the pivot to an oblique back view, opens the legs and left hand, moves the skirt, retimes the initial crop and lowers the elbow. Added close flowering bough in front of the existing lens, cut during the occlusion and took a steeper exit around the bare branches. Reduced the trailing copies of the profile at 1912–14 by shortening the shutter. A larger change in azimuth exposed Yuyuko entering erroneously from the right, so I reduced it to 14° at 1910.

New probes supersede first take. Left then right foot lift .053 m at 1796 and 1804 respectively. Both down at 1800, 1810, 1819, 1833, 1844, 1860 and 1878, within 4 mm of horizontal marks after the turn. Right grip residual zero throughout samples. Left lets go at 1813, .431 m clear at 1819, .249 m at 1826 and back on the mark by 1833. Another twenty seek checks passed. Both characters checked again from four sides.

The same reviewer confirmed both major fixes on f336f7fd1898 and pointed out branches disappearing on 1912. Changed the whip cut to 1910.5 and composed a second tree at (53.804,0,−6.19) into the approach. At 1911–14 the branches now slide left behind her head. Direct comparison with the previous retake raises the last window from .826 to .842. Checked 16 more seeks. Twigs are still denser through 1906–10 and the bough crosses faster on 1881. The glow on the thin line remains subdued. One full render stopped midway. Resumed from verified ranges. The following handle is provisional.

### Petal

The 52-frame lateral cycle repeats through the fan opening. Tested an extra .64 radian turn to the side. It left the ornament foreshortened at 1938 and pushed the near cheek in front of the hair at 2028. I favoured a front oblique view, then a shoulder turn to profile. A higher hold sent the fan edge up to y188 at 1982, a lower wrist brought this back to y237 against y234. The rim falls eight times. The pleats are hinged at sixteen ribs and the fabric corrugates into depth as they close. The first turntable showed a knee coming through the gown at 1982. Added an outer layer with room for the lifted leg. Rechecked four compass views of the complete costume with fan. The original pointed petal had a rounded end under foreshortening. Changed the loft direction across the split, cupped both lobes, and dipped the camera into the fall.

Initial left sole (56.031,0,−4.091) at 1915, 1928 and 1941. Right sole (56.089,0,−3.789) at 1941, 1958, 1964 and 1967. Palm to fan pivot residual zero in 27 readings from 1915 to 2129. Petal height 1.502 m at 2086, 1.438 at 2115 and 1.215 at 2129. Camera position changes from (56.193,1.446,−2.108) to (56.110,1.406,−2.100) from 1914 to 1915.

Independent reviewer of ed93d914f8d5 read a possible back view, rightward turn and cropped grip. Tested a rear turn with the same rig. It puts the knot on the right and loses the triangle on 1923–59. Kept the front oblique. Reviewer identified weak sway and shoulders merged with the hair at 63.83–66.95, bowed chin and gaze missing the petal at 66.95–69.9 and excessively deep dips at 68.58 and 69.45. I moved the cap, increased the lateral extremes, lifted the gaze, introduced a collar and changed the wrist flex and tilt. Brought the petal closer around 2060. In 67fa6703fab9 the reviewer confirmed the turn, timing, close pass and fan lows. Profile, cap angles and stray particle remained visible. Direct retake pairs at 1915–2129 showed the cheek was still recessive. Final pass adjusted the jaw volumes, the top lock and ornament, changed the fall of the other petals and retimed the roll. Inspected the fan turntable again.

In 029fca039d89 the right-edge speck at 2095 is gone and the jaw clearer in full pairs at 2044, 2048, 2058 and 2060. The crown and collar are squarer than the source and the thicker locks still touch the shoulders in the sway. The long edge of the final petal is a little straighter. Its roll and departure from the cheek differ by about two frames. Kept the turn and wrist action. Final 23 grip measurements had zero anchor error, and heights on the last fall were 1.498, 1.435 and 1.216 m. The final frame of the requested movement is 2129. The source continues in the review handle.

### Integration recheck

First complete build with 070e20e passed the delivery checks at .91968 mean and .92430 median. Checked every join with consecutive frames. Found two short discontinuities in the first third. At 201–202 the far sleeve changed angle and both elbow gaps opened simultaneously. At 440–441 the shaft receded over the top of the frame just before the catch. Kept the earlier delivery and accepted clips for comparison.

For offering, carried the last stride, both pole directions, right wrist, hair and torso rotation through the arc into the apple lift. Right wrist at (−.281,.726,−.078), (−.274,.721,−.052), (−.264,.719,−.022) at 201–203. Palm anchor still exact at 202–219 and 357. Compared c8f1aca0fda0 to 8ca8f6abfe19. The gap now opens progressively, first 15 frames improve to .91866. Apple remains attached and later release is unchanged. No regression flags. A renderer stopped during evidence preparation. Repeated validation from verified files.

For flight, changed the shared vertical approach of rider and broom in 441–443. The top edge now persists through the hand entry. In the 439–444 comparison against b9e77b304d13 there is still a diagonal loose tie beside it. The grip approaches from 218 mm to 147, 50 and zero at 444, with no change in inversion, hold or bite. Compared the bristle pan, bite and exit again. No rolling or regression alerts.

Tower 8bfef83859d6 compared with 7cedf41c75f3. Decoded film and witness frames match exactly from 614 to 840, including the bank, pinch and release. Only the 30 outgoing frames changed, now showing the completed spin into Patchouli. Rechecked the synchronized and slow views. Agreement .942616, no change in foreground, motion or edge metrics.

Gesture 18d1385017a2 compared with b0b6e9d643b4. Both views match at 811–1097 with identical metrics including the .931457 mean. Frame 1098 now keeps the rounded hand in front of the wing as intended in tea. Checked the book arm, second reach, vocal entry, finger and overlap again. The wrist still clears the cheek a little early.

Tea 1bb6bd39b937 compared with bf94db2418a5. Film and witness agree exactly over 1068–1273, including the hand overlap and opening cup seams. Mean .899783. The following 30 frames now track the leading piece of rim. Compared both sides of 1273/4 and the turn, extension and separation with music and slow samples. The initial grip sits lower than the source and the thicker pieces clear along different paths. No regression in any of the three dependent sequences.

Second complete build at 64500f2 scored .91975 mean and .92443 median. Reviewed the full soundtrack, all frame pairs as thumbnails and the joins again. On the cut into the garden, the centre of the white line moved from y200.5 to y179 on the 480 × 360 grid. In the source the movement is from y198.8 to y197.2. Changed two camera heights at the start of the pullback. The 1739 eye is now (59.223,1.512,.406). The line centre moves from y200.5 to y198.5, then y196.5. The curve returns to the previous framing as the figure comes into view. Compared abe2a51195c0 with e1b4944bf2b2 at 1737–1758 and through both turns. First 15 frames improve from .93691 to .97232, foreground IoU over the sequence from .57248 to .58074. Both views match the earlier version exactly at 1797–1914. The following handle now includes the walk and fan entrance setup. All 59 reverse checks matched.

Petal 4ea383b6f541 compared with 029fca039d89. All 275 decoded frames match in both views, including the entry through the branches and the extra second of context after frame 2129. Rechecked the synchronized and slow views. Fan timing, grip, cheek and closing petal are unchanged. Mean .933875.
