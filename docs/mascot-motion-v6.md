# Stable walking v6 — 2026-11-02

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

> Rejected: the frozen torso/animated legs created a visible anatomical seam and lower-body flicker. Superseded by [v7](mascot-motion-v7.md). Pixel-identical facial imagery was not an adequate acceptance criterion.

Replaces the rejected v5 independently generated walking poses. Those changed identity and costume proportions between images; correct timing alone could not remove that flicker.

Production uses `walk-v6.webp`, a lossless8×5 atlas of40 frames. The face, hair, beard, arms and upper costume use the exact pixels of one approved v4 painting on every frame. The lower body uses the original approved ten walking frames, without the later generated inserts. Bidirectional optical flow creates intermediate motion on premultiplied RGBA, preventing black transparency fringes. The master upper-body pixels are restored after interpolation. The sequence loops over1260ms (31.5ms/frame); route speed, manual/auto scheduling, hidden-tab pause and480ms toss are unchanged.

Offline builder: `scripts/build_stable_walk_v6.py`. OpenCV5.0.0.93 is isolated in `D:/vieux-fou/.runtime/motion-tools`; it is not an application dependency. No flow calculation, rigging or new image generation happens in the browser. Intermediate leg frames may show motion softness; the face/torso are not crossfaded or redrawn.

The first puppet-mesh prototype was rejected for distorting trouser silhouettes. Its source/contact/atlas are retained with `rejected-rig` names in `docs/design/mascot-audit-v6/` and are not referenced by the storefront. Only `stable-*` files document the shipped version. Earlier v3/v4/v5 art remains preserved.

Regression tests compare all nontransparent master pixels through row150 against every decoded production frame, byte for byte, and check temporal continuity including the loop boundary. React tests verify frame order,8×5 positioning, monotonic time, manual/auto exclusion and hidden-tab pause. CSS loader keyframes select discrete grid cells; the background actor uses the existing shared scene clock.

Browser QA records six widths, keyboard/pointer activation, real CSS pause/resume, recovery and480ms flight in `docs/qa/mascot-motion-v6/`. Visibility is simulated in the isolated QA page; native background-tab throttling is not measured by that script.
