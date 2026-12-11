# Vieux Fou motion refinement plan — 2026-11-02

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](../../README.md); verify behavior against source. Original dated content follows.

User correction: sweater in EVERY cycle, more genuine in-between frames for looking/gestures, slower walking.

- [x] Test deterministic schedule: sweater every cycle, 24 consecutive frames per action sheet, measured speed on360/390/768/1280/1920.
- [x] Generate/inspect three transparent 6×4 sheets (24 frames each): looks, edge/pivot, sweater. Keep PNGs/provenance and encode production WebP.
- [x] Load all action sheets before playing, render only one character. Update10fps frames; compositor transforms interpolate route; keep existing10-frame walk.
- [x] Set walk speed to0.55 actor-width/second (66px/s phone,96.8px/s desktop), duration follows actual distance. First wait and idle gap15000ms; never restart an unfinished scene. Sweater after every return.
- [x] Update integration tests for pause/visibility/resize/loading/each-cycle prop. Update rules/docs so legacy fourth-cycle policy cannot recur.
- [x] Run test/lint/build/architecture/contract/React Doctor, inspect desktop and phone and save proof.

No commits or unrelated changes: workspace shared with ongoing design work.
