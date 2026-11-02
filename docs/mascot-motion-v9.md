# Shh-to-sweater transition — v9

The abrupt transition was between the original finger-at-lips pose (v8 slot6) and the next hands-at-sweater pose (v8 slot7). V9 inserts three complete whole-body paintings: finger leaves the lips/lowers to chin, hand passes the chest, hand reaches the sweater at the waist.

sweater-v9.webp is a4×5 grid of19 cells,640×384 each. All sixteen v8 keyframes are retained unchanged; only three slots are inserted after slot6. Their100ms intervals match the current throw-motion cadence. The original shh pose retains its140ms duration. This adds300ms before the existing windup: release now occurs at2080ms, the hand sequence ends at2220ms. The current900ms flight, accepted walking and v8 wall action are preserved.

No torso/leg splitting or optical-flow blending is used. Whole new poses are rigidly scaled to354px body height/baseline371 and aligned between the existing planted-foot positions. Old v8 source pixels are copied verbatim. Raw source: mascot-source/sweater-v9-shh-source.png. Source preservation and atlas hashes: mascot-audit-v9/geometry.json. Numbered frames and shh-contact.jpg are retained there.

Rebuild with scripts/pack_shh_v9.py. scripts/test_shh_v9.py verifies all sixteen prior complete frames, three inserted slots, dimensions/durations/baselines and unchanged walking/wall/prop assets. React tests verify the lowering sequence and delayed release with the previous cadence. Browser recordings are in docs/qa/mascot-motion-v9/; clean recordings contain no injected visibility pauses.
