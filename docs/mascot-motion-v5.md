# Mascot v5 — 2026-11-02

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

> Rejected for visible identity/texture flicker. Production walking is now specified in [v6](mascot-motion-v6.md); this document is historical.

Supersedes v4 walking and toss timing. Interaction, collection route, initial idle gap, manual/auto exclusion and hidden-tab pause/resume remain as specified in mascot-motion-v4.md.

Walking uses walk-v5.webp:24 unique painted poses over1260ms (52.5ms/frame),240×240 cells,5760×240 atlas. This replaces the14-slot sequence with repeated changes of gait phase. Eight keys and sixteen in-betweens were generated, then harmonized into a single24-pose source to reduce changes of identity/proportion between images. Two early24-pose attempts were rejected for holding the raised foot too long. All source sheets, including rejected attempts, are retained in docs/design/mascot-source/walk-v5*. Production uses only walk-v5-final-source.png. Numbered poses/contact/GIF and geometry are in mascot-audit-v5; the original v3/v4 sources remain intact.

Both walking and gesture frame selection now use mascotScene and the same monotonic performance.now clock. The background walking span has no independent CSS sprite animation. Inline atlas/frame selection changes atomically with its phase; no fade/interpolation between sprite positions. Global RequestLoader uses the same24-pose atlas on its own CSS steps cycle while requests are pending.

Each figure is explicitly normalized to221px high, baseline232px on240×240, with room for extended feet. Alpha-threshold measured heights218–221px reflect thin antialiased crown tips. Render walking cells at150% actor width, margin−25%; gesture geometry remains125%/−12.5%. Physical body height is unchanged. Packing does not warp limbs or add duplicate filler frames.

Sweater flight is480ms rather than1100ms. Horizontal travel is linear, with a two-part upward/downward arc and rotation; the prop is removed when the flight ends. Recovery continues its full four140ms frames after release; it is not sped up or cut off to fit the faster toss. Scene duration includes the entire recovery. The CSS duration is provided by the same throwDurationMs constant as the JS phase calculation.

Regression checks cover24 consecutive slots across two loops in both directions, monotonic rendering across wall-clock changes, flight start/end, preserved recovery, manual/auto timing and hidden-tab resume. scripts/test_pack_mascot_v5.py checks dimensions, source order,24 unique painted frames, stature and baseline. Browser QA writes screenshots/video/results into docs/qa/mascot-motion-v5/.
