# Wall contact and throw in-betweens — v8

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

> The wall action remains current. The shh-to-sweater transition is extended in [v9](mascot-motion-v9.md); use v9 for current sweater counts/timing.

User-approved v7 walking, route speed and480ms sweater flight are preserved. Only wall and sweater gesture atlases/timings are updated.

## Wall contact

edge-v8.webp contains15 complete poses: reach, contact, lean onto the palm, hold, push away, lower hand and pivot using the accepted original turn. Each slot is100ms; the strongest lean (slot4) holds for an additional600ms, giving700ms at the contact pose and2100ms total. Return walking begins only after the complete pivot. Hidden tabs preserve the remaining hold time.

Six generated whole-body poses are saved in mascot-source/edge-v8-inbetweens-source.png. Rigid placement keeps the planted feet aligned to the approved reference while the hand reaches toward the boundary; no body parts are spliced. A shared scale across that sheet retains the natural reduction in apparent height when leaning instead of enlarging the bent figure.

## Throw

sweater-v8.webp contains16 complete poses, retaining the ten accepted source keys and adding three windup and three release in-betweens. The first seven slots retain140ms cadence. Slots7–14 use35ms intervals, then slot15 releases the separate prop at1260ms and holds through1400ms. Thus the overall preparation/release timing,480ms prop flight and four recovery frames remain unchanged. New poses keep the sweater in hand until release; the prop is not duplicated before that moment.

Sources: sweater-v8-windup-source.png and sweater-v8-release-source.png in mascot-source/. Throw figures are rigidly aligned by their planted feet. No interpolation, mesh deformation, fixed torso or per-part compositing is used.

## Packing and verification

All action cells are640×384; edge grid5×3, sweater grid4×4. Transparent space fits extended hands and cloth without shrinking the figure. Accepted320×384 keys are padded by160px on each side, leaving their visible pixels untouched. Action cells render250% of actor width with−75% margin; physical body height and ground baseline match the previous approved keys. Look/recovery/walk retain their previous geometry.

scripts/pack_gestures_v8.py saves per-slot PNGs, numbered contact sheets, GIF timing previews and geometry.json in mascot-audit-v8. GIF intervals round to the format's10ms precision; the website uses the actual35ms tail timing. The manifest records the unchanged accepted walk SHA256. scripts/test_gestures_v8.py verifies counts, total durations, dimensions, baseline, no clipping and exact source-key pixels.

React tests cover the held wall pose, full pivot before departure, all six throw in-betweens, unchanged flight start/end and precise pause/resume of the hold. Browser QA saves screenshots, a paused diagnostic recording, and separate clean390px/1440px cycle recordings without simulated pauses in docs/qa/mascot-motion-v8/.
