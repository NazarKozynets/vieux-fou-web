# Walking rollback v7 — 2026-11-02

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

> Walking remains approved. Wall/throw gestures are updated in [v8](mascot-motion-v8.md).

The v6 torso/leg composite was rejected by the user: the fixed torso disconnected from the moving hips and interpolated legs flickered/ghosted. The pixel-identical face check did not validate anatomical continuity. Do not use that approach again.

Production now uses ten complete approved original walking frames, losslessly repacked as walk-v7.webp (2400×240,10 square cells). Every nontransparent pixel of each frame is verified against its entire source image, from head to feet. No frozen upper-body patch, optical-flow warping, crossfades or independently generated extra poses are used. Source originals and rejected experiments remain archived.

This deliberately restores the original ten-frame cadence over1260ms. It does not claim to deliver a new smooth40-frame animation. A smoother replacement needs a coherent full-body animation source; increasing frame counts by mixing unrelated drawings or splicing torso/legs is not acceptable.

Manual/automatic exclusion, collection-bounded travel, hidden-tab pause/resume and480ms throw are unchanged. Frame selection remains on the shared monotonic scene clock. The network loader uses the same whole-body atlas.

Rebuild/verify art with scripts/pack_fullbody_walk_v7.py. Contacts and unmodified packed frames are saved in docs/design/mascot-audit-v7. Browser QA saves its results in docs/qa/mascot-motion-v7/.
