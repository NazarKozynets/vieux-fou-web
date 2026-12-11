# Vieux Fou: current motion contract (v4, 2026-11-02)

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

> Walking and toss timing are superseded by [v5](mascot-motion-v5.md). This file preserves the interaction/route contract and v4 history.

This supersedes the historical v3 behavior in mascot-motion.md.

One actor: idle, glance, walk left, palm/pivot at collection content edge, return home, inspect/shh/toss sweater, lower arm to the exact initial pose while the sweater still flies. Every cycle includes the sweater. First wait and gap after completion: 15000ms.

## Manual and automatic starts

Click the old man to play one full scene immediately. The transparent native button has Ukrainian/English labels, keyboard Enter/Space and visible focus; it is unavailable until all five atlases load. There is no separate footer preview button. The footer automatic-motion toggle remains.

Both starts share one timeline/interval. Coalesce rapid clicks; ignore clicks during an active scene, including the automatic-start boundary. Never restart or queue another pass. A manual start replaces the remaining automatic countdown. After completion, enabled automation waits a fresh 15000ms; disabled automation stays idle. Manual playback never changes vf-background-motion-v1.

Hidden tabs pause JS elapsed time and CSS travel/steps/toss on their existing DOM nodes. Returning resumes the same phase/frame and remaining wait; no reset or catch-up. Resize and explicit stop reset to idle. Clean up timers on hide/unmount.

## Saved art and timing

- look/edge/sweater-v3.webp: 10 slots each, 140ms per slot. Prior accepted v3 poses remain; v1/v2 are unused.
- recover-v4.webp: 4 slots at140ms after release. Final slot is the exact v3 look-00 PNG. The independent sweater-prop.webp flies1100ms from release; recovery finishes before flight does.
- walk-v4.webp: original10 frames plus4 in-betweens, 90ms each, 1.26s loop. Keep original walk-sprite.webp.
- Raw sources: docs/design/mascot-source/recover-v4-source.png, walk-inbetweens-v4-source.png, walk-inbetween-b-v4-corrected.png. Raw B has a third arm and is rejected; the corrected single B is used. Preserve both source versions.
- Numbered contact sheets, individual PNGs, geometry.json and motion-preview.gif: docs/design/mascot-audit-v4/. GIF is a frame/scale audit, not a live-site recording. Prior audit: mascot-audit-v3/review.md.

pack_mascot_v4.py normalizes gestures to320×384, height354px/baseline371px. Walking uses200×240 cells, height218–224px/baseline232px, new figures221px high. Extra canvas width fits strides without shrinking the body. Both render at125% actor width, margin-left−12.5%. Explicitly upscale small sources; never thumbnail(). Clean disconnected neighbor fragments on packed copies, preserving originals. Seven Python regression checks protect counts, body scale, baseline, upscaling and exact final idle.

## Route and layers

sceneTiming matches .store-container content edges: max1440px including64/32/16px gutters. documentElement.clientWidth excludes scrollbar; extra monitor width shifts, never lengthens the route. Speed0.62 actor widths/s (74.4px/s phone,109.12px/s desktop), about13% faster than v3. Route legs use one CSS transform animation each; JS checks20ms but updates React only on phase/frame changes.

Art stays behind content, absolute/z-index−1, aria-hidden and pointer-events:none. A separate transparent body-sized hit area accepts idle clicks only; all catalogue controls and intro text are above it, including compact favorites. No second figure or horizontal overflow. Per explicit user direction decorative animation still plays with reduced motion; the exception does not apply to the request loader.

All server calls use shared/api/http.ts and request-activity.ts, released in finally after JSON. RequestLoader uses walk-v4.webp in place until all requests finish, including failure/timeout/abort. Fast requests are never delayed. Native dialogs use the same loader; the page instance hides while they are open. Loader is static under reduced motion. Preserve form locks, errors and product skeletons.
