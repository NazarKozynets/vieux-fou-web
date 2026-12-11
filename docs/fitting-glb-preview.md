# Prepared sweater GLB preview — 2026-11-02

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

2026-11-03 release preparation supersedes the earlier pilot paths: the real sweater
is bound to `vf-knit-01`, owner-confirmed M, cream. Product links carry prepared
size and colour and never substitute an unrelated demo; S/L/XL stay purchasable
without pretending their 3D has been generated. `/fitting-preview?product=vf-knit-01&size=m&color=cream`
opens the new publication. The old test publication remains available.

Published profiles optionally include modelBytes, posterUrl and exactly eight
views [{angle,url}]. The parser validates sizes, unique ordered angles and local
revision-scoped WebP URLs. The page shows one poster during 3D loading, switches
to a single selected image on failure, and provides Images/3D and explicit retry.
Images mode survives figure changes without another GLB download. Broken images,
locale, camera, abort/activity and GPU disposal have regression coverage. Checkout
in the original tab remains independent of the separate preview tab.

New GLBs carry explicit versioned material roles/policy (configured printMaterials),
consumed by storefront and local review. BLEND prints draw after depth-writing
shells; MASK/OPAQUE prints retain their depth/alpha semantics. Meshopt decoding is
bundled locally; no CDN/runtime preparation-service connection is needed.
Lossless geometry/UV/index checks and selective lossless texture compression reduce
this batch from ~15.85MB to ~11.49MB per model (about 27.5%). Per-profile poster is
small WebP; the remaining angles load only when selected. Real phone/hosting
acceptance remains a separate next milestone.

2026-11-03 print-layer correction: CLO exports the two logos as separate BLEND
meshes. Sorting these together with BLEND fabric by camera distance could hide a
logo when orbiting. `configure-garment-layers.ts` keeps the original textures,
smooth graphic alpha, fabric opacity map, colours and geometry. For tagged garments
with recognised separate print materials (`logo`, `graphic`, `print` prefix, or
explicit `renderRole: print`), the cloth shell writes depth and the prints draw
after the shell with depth testing retained. Empty fabric texels do not occlude.
Materials are cloned per shell so shared materials on unrelated objects stay unchanged.
This is a storefront rendering fix; native exports and published GLB bytes are untouched.

Verification: 169 client tests, lint, formatting, architecture/API checks and build;
real headless WebGL regression confirms print visibility and foreground-cloth
occlusion, plus 30 views across all three published profiles and the actual
storefront page. The regression fails with the old rendering policy. Reproduce with
`node scripts/print-materials-check.mjs <local-playwright-core-index.mjs>` against
the running dev site; add output directory and `before` to reproduce the old failure.
QA uses an isolated headless Chrome profile and never attaches to the owner's
browser/CLO session. Review now consumes the same versioned material policy.

Connected batch continuation: `/fitting-preview?product=PRODUCT_ID` now reads a
validated static `/try-on/PRODUCT_ID/manifest.json`, with optional `size`/`color`
query filters. Published variants have UK/EN product/color names and measured
profiles; missing products or sizes never fall back to the unrelated pilot.
Product dialogs discover their own manifest and open it in a new tab. The original
no-query pilot remains available. Shared HTTP activity, abort/timeout handling and
locale persistence are retained. Source CLO files and queue management are not
published. See fitting-service/docs/batch-tool.md and docs/qa/batch-tool/README.md.

Current milestone supersedes the earlier shirt history below: three sweater GLBs are published locally. Actual native CLO CSVs measure height/chest/waist as 178.02/99.99/85.01, 178.02/97.99/83.01 and 178.02/101.99/87.01 cm. The form matches a prepared figure; the manual selector replaces the asset while preserving camera position and target. Color, burgundy trim, both logos and the owner's intentional opacity map are retained. Each GLB is self-contained (~15.85 MB); no physics or GPU server. See `fitting-service/docs/sweater-glb-library.md` for provenance and limitations. This is one garment size and one height group, not nine profiles or individual fit prediction. The remaining sections preserve earlier implementation history.

User-approved spike: one prepared T-shirt on a neutral mannequin, orbit and zoom in the browser. No weather, measurement matching, catalog publication or GPU server.

Open `/fitting-preview` on the existing client (http://localhost:3001/fitting-preview). The route is lazy-loaded; Three.js is not part of the initial storefront bundle. No NestJS or fitting-service API is called by this page. It only loads the local static GLB and existing fonts/brand assets. An ordinary static host with SPA fallback can serve it.

The white T-shirt (`vf-tee-02`) product dialog now has an ordinary `target="_blank" rel="noopener noreferrer"` link. The original shopping tab keeps the selected size and bag. The sample notice is visible next to the link; other products have no 3D action until their own artifacts are prepared. Availability is explicitly scoped to the pilot ID for now; replace that condition with published catalog metadata when the importer/API integration is implemented.

2026-11-02 branch clarification: the user meant taking uncommitted design work from the other design chat, not merging this work into main. Inspection found both chats use the same `D:/vieux-fou` checkout, with no second registered client/server worktree. The latest design files are already shared. No files were copied over that design, no commits or branch pointers were changed for this clarification, and main was left untouched.

New-tab verification: an actual click opened a second `/fitting-preview` tab; the original tab stayed on `/` with the product dialog and size M selected. Prepared preview rendered in the new tab. Proof: `docs/qa/glb-preview/product-new-tab.png`. Three focused product/viewer tests passed, as did lint, TypeScript, architecture and production build. The concurrent full-suite run had 65 passing / three failing tests, all failures in `widgets/brand-motion/BrandMotion.test.tsx` during active animation changes in the other chat. Those files were not modified by this change. This result supersedes the earlier all-green full-suite snapshot until that parallel work is complete.

## Presentation

Minimal editorial product view: the existing outlined wordmark, Cormorant Garamond display type, Manrope controls; warm paper `#f5f3ee`, stage `#ece9e1`, ink `#302f2b`, thin rules, square 44px controls. Large model on the left, factual sample details on the right; stacked on narrow screens. Only the fabric swatch is round. Studio illumination is functional; no decorative animation or auto-rotation. UI copy and accessible labels are Ukrainian/English in the shared dictionary.

Front/side/back/full-figure controls, drag rotation, wheel/pinch zoom, accessible rotate/zoom buttons, loading and failure states. Locale changes preserve the camera and do not recreate the viewer. Frames are requested only on interaction, resize, model load and visibility restoration. Disposal releases controls, observers, materials, textures, bitmap images and the WebGL context. The shared request loader covers asset loading.

## Asset preparation

The fitting-service repository contains `clo_export_glb.py` and `tools/glb/prepare.mjs`. Export refuses scenes other than the existing `data/probe/shirt.zprj` working copy. It does not save or change the CLO scene.

CLO 2025.0.148 exported an embedded JSON glTF despite `.glb` and the binary flag. The preparation tool detects that representation and writes a genuine self-contained GLB. Hair, eyelashes and teeth are removed; body and eyes receive one matte neutral material. Only the mannequin is simplified; the simulated garment's surface is preserved. Fabric textures are limited to 1024px. The viewer adjusts light and fabric appearance without running physics.

Raw export: 147,643,084 bytes. Prepared GLB: 10,342,340 bytes; 217,632 triangles; 37 meshes; five textures. Khronos glTF Validator: zero errors, 13 warnings (generated tangent space and inherited CLO skinned-node hierarchy), three NPOT texture information messages. No external model resources. Browser validation remains necessary; do not call this a production performance benchmark.

The sample is the installed plain slim T-shirt, one existing Thomas body and one size. No Vieux Fou logo or made-up customer measurements have been added. Body geometry is a neutral rendering of that existing avatar, not a newly calibrated set of nine bodies.

## Verification

- GLB validator: zero errors; browser console: no errors/warnings observed during front/side/back and zoom checks.
- Actual IAB drag rotation at a mobile viewport changed the model and cleared the selected preset.
- English/Ukrainian switching preserved the selected back view and retained one canvas.
- 390x844 responsive check: no horizontal overflow; orbit/zoom/view buttons visible. This is viewport emulation, not a real-phone GPU or pinch benchmark.
- Desktop and mobile screenshots: `docs/qa/glb-preview/`.
- Final client typecheck, lint, architecture and production build passed; 66 tests across 15 files passed, including late WebGL-resource cleanup under StrictMode. The 3D chunk is lazy-loaded (about 160 kB gzip); Vite reports its usual >500 kB uncompressed chunk-size advisory.
- React Doctor full scan: 92/100, one pre-existing native-dialog warning in `shared/ui/Modal.tsx`; no finding in the new preview files. That unrelated dialog was preserved.

Anti-slop self-review: 1/10 (familiar split layout), distinctiveness 8/10 (brand type/wordmark and a garment-first interaction). Readiness 9/10. These are design judgments, not automated measurements.

## Limits

Requires browser WebGL 2. There is no individual fit calculation, weather simulation or automatic import-to-GLB publication. Pose, garment quality, final art direction and low-end-device budgets remain to be evaluated. Full-figure view and zoom intentionally allow inspecting the entire prepared mannequin.

Future weather app idea is recorded on the owner's Desktop and in `fitting-service/ROADMAP.md` / `docs/weather-app-idea.md`.
