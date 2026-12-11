# Connected batch tool — 2026-11-02

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](../../README.md); verify behavior against source. Original dated content follows.

Cleanup update: the owner requested removal of temporary runs and duplicates.
The smoke data directory and public batch-smoke demo namespace below were deleted.
Screenshots record the earlier verification; the regular three-profile pilot remains.
Current garment: D:/vieux-fou/Одежда/Свитер.zprj. See fitting-service/docs/batch-tool.md
for the consolidated library/import/runtime layout.

`review.jpg`: loopback-only review server with locally bundled Three.js, working
GLB and profile selector. Native contact sheets and downloads appear below the viewer.
`product.jpg`: generated per-product manifest loaded by the actual fitting route,
with size/color selection and three measured bodies.

The demo uses previous real sweater exports, not a new CLO calculation. Offline
smoke root: fitting-service/data/batch-smoke/da1562793dd543c8b7894c141563b234.
Demo URL: http://127.0.0.1:3001/fitting-preview?product=batch-smoke-da156279.
The live catalog and existing pilot registry were not replaced. New native acceptance
is pending; no desktop/native window input or CLO script execution occurred here.

Checked in browser: GLB rendering, profile selection in review, product metadata,
published size M/cream, neutral body and logos. No captured error/warning messages
in either page. Unit tests cover variant switching, absent size/publication, language
persistence, cancellation and strict manifest validation.

The M label in this isolated smoke is test routing metadata, not evidence that
the native sweater corresponds to commercial size M; the real acceptance package
uses size code `sample`.
Existing orbit/zoom and camera-preserving viewer are reused.

Final checks: 117 client tests/22 files, TypeScript, ESLint, production build,
architecture and OpenAPI type freshness passed. Fitting service: 34 Python tests
and 8 GLB preparation tests. Native files parse as Python 3.7. React Doctor 89/100,
one unrelated complexity warning in BrandMotion.tsx; no finding in the batch feature.
Vite retains the lazy Three.js >500 kB advisory. All three assembled GLBs: 0 validator
errors/17 inherited warnings, approximately 15.85 MB each. No new physical-fit or
real-phone performance claim.
