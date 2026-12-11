# Sweater pilot review — 2026-11-02

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](../../README.md); verify behavior against source. Original dated content follows.

- `desktop.jpg`: Ukrainian matching form, 178/98/83 input, real slimmer sweater.
- `camera-preserved.jpg`: back/rotated/zoomed camera survives switching fuller → slimmer; no preset incorrectly highlighted.
- `mobile.jpg`: 390 × 844 viewport emulation, full page; 184/102/87 selects the closest 178/102/87 figure and displays the outside-library notice.

Native CSVs: base 178.02/99.99/85.01, slimmer 178.02/97.99/83.01,
fuller 178.02/101.99/87.01 cm. All three real GLBs loaded in IAB. Front and
back logos visible; side/back/full-figure/rotate/zoom controls exercised.
English switch retained input values and selected figure; switched back to
Ukrainian for handoff. Camera preservation also has a regression test.
One canvas remained; no captured browser errors/warnings; no horizontal overflow
at desktop (1265px content viewport) or mobile (375px content inside 390px viewport).
Initial camera framing now adapts to canvas aspect so sleeves and hem fit on mobile.

Checks passed: 104 client tests (19 files), TypeScript, ESLint, architecture,
OpenAPI type freshness, production build, 7 GLB-tool tests, 24 fitting-service
Python tests. React Doctor changed scope 93/100, no findings. Vite retains its
existing advisory for the lazy Three.js chunk >500 kB uncompressed (~162 kB gzip).
All three GLBs have 0 validator errors / 17 warnings inherited from CLO (generated
tangents and skinned-node hierarchy). Each asset is ~15.85 MB; no mobile GPU/network
performance benchmark is claimed.

Limits: emulation, not a real phone or pinch test; no injected browser WebGL/network
failure; no automated cloth-penetration check or physical-fit approval. One garment
size, one height group, three nearby bodies. No production deployment.
