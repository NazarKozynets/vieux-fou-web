# Catalog gallery trial

The user selected a shared-background object gallery inspired by ERL, with occasional close-up editorial details inspired by Camiel Fortgens. This trial is on `codex/main-site`, uncommitted for visual review at the running local site.

## Visual decisions

Updated 2026-12-03 after direct user feedback: two staggered columns on a neutral graphite surface (#505052), off-white text (#f0eeea) and neutral secondary text (#d9d7d3). Product captions now use the selected Golos Text sans-serif; the lower newsletter heading keeps Manrope; the approved masthead typography, backdrop, navigation and single actor retain their existing styling. Visible 01/02/03 numbering and all editorial slogans/eyebrows were removed. The close-up is just the actual image with its factual product name and price. Golos Text is bundled locally through Fontsource after the user selected option B from the separate specimen. No motion library was added.

The default featured view inserts one actual garment close-up after the first two items. Filters, search, price sorting and wishlist omit the insert. The detail CTA opens the matching product. No new product/material/manufacturing claims were introduced.

## Image provenance

Four background-extraction derivatives were made with the built-in ImageGen tool from the exact existing `public/images/clo/*-front.webp` edit targets. These are edited original product renders, not new product designs. Original sources remain untouched and continue to be used in product dialogs and as failure fallbacks. Unknown source images never borrow one of these cutouts.

The resulting transparent PNGs are copied unchanged, retaining alpha, to:

- `public/images/catalog/maille-ligne-front.png` from `maille-ligne-front.webp`; built-in output `exec-7a96d08b-19fd-48f5-a3b6-84eae66adb34.png`.
- `public/images/catalog/maille-monogram-front.png` from `maille-monogram-front.webp`; built-in output `exec-75977786-cc78-44d0-8fc7-d5a6f30cee7c.png`.
- `public/images/catalog/tee-noir-front.png` from `tee-noir-front.webp`; built-in output `exec-9626c78a-3cbe-4aba-b831-c8f0d077f5c2.png`.
- `public/images/catalog/tee-blanc-front.png` from `tee-blanc-front.webp`; built-in output `exec-035f4f05-cfaf-406d-b359-5f5f8df946e1.png`.

CSS crops transparent margins using measured alpha bounds without changing the raster files or garment pixels. Editorial details are CSS crops of the exact original `maille-ligne-front.webp` or `maille-monogram-front.webp` source belonging to that product. The legacy `maille-detail.webp` and `maille-wordmark.webp` assets depict different samples and are intentionally not used. The same source-image mapping owns the verified crop and product association.

Exact prompt used for each of the four independent edits:

> Use case: background-extraction. Asset type: exact existing ecommerce product cutout for a fashion catalog. Input image is the EDIT TARGET, the existing Vieux Fou garment photograph/render, not a style reference. Remove ONLY the grey studio background, make it genuinely transparent alpha. Preserve the EXACT existing garment: silhouette, pose, proportions, drape, seams, fabric texture, trim colors, logo geometry/lettering, logo location/scale, lighting, all folds. No redesign, no retouching, no new details, no person, no hanger, no ground or drop shadow. Do not change the product or reconstruct logos. Keep the entire garment visible and center it with a small equal transparent margin. Original garment pixels should remain as close to input as possible. Output one high quality transparent PNG of this same garment only.

Request option: `transparent_background: true`. No API/CLI fallback, remote stock imagery, CLO run or new 3D rendering was used.

## Verification

Regression tests cover matching detail CTA, every product remaining purchasable, filtering/price sorting without editorial distraction, failed-cutout fallback and unknown image sources. All 150 client tests passed across 26 files. Lint, format, typecheck, architecture, API freshness and production build passed. React Doctor 0.9.23 analyzed the changed source with 0 new errors or warnings; no telemetry or remote score requested.

Fresh isolated Chrome checks passed at 1440, 390 and 320 px: all gallery images loaded, no page errors or horizontal overflow, category filtering, price sorting, matching detail-to-product opening, size M saved to the local bag, and UK/EN switching with the bag preserved. No order or server data was written. Main labels have 4.99:1 contrast against the gallery surface; secondary text was lightened to exceed 4.5:1.

Independent review identified an important mismatch in both legacy detail images. Both were replaced with product-owned crops of the exact original front images; two parameterized source/CTA regression cases were observed failing before the fix, then passing. The legacy details remain untouched and unused. A second important finding showed native Tab/Shift+Tab focus hidden behind the existing pinned masthead. Scoped root scroll-padding now accounts for the 80 px desktop header, 64 px mobile header and 380 px pinned masthead. A real Chrome regression was observed failing before the fix and passing afterwards in both directions at 1024×700, 1440×900 and 390×844. No scroll listeners or duplicate actor were introduced. The initially flagged secondary-text contrast was already raised above 4.5:1. No review findings remain deferred; purchase/locale checks and the corrective verification were completed by the implementer.

Design rubric self-check for this trial: AI Slop Score 1/10 (a familiar grid remains as the underlying responsive mechanism); Distinctiveness 8/10 (original garments, preserved brand system, staggered silhouettes and one actual garment detail). These are subjective design judgments, not automated accessibility or conversion measurements.

## 2026-12-03 refinement verification

All 150 tests, lint, format, typecheck, architecture, API freshness and production build passed after the refinement. Regression assertions cover removal of visible numbering and the rejected headline. Fresh Chrome checks at 1440, 390 and 320 px confirmed the neutral background, no page errors/overflow, all images loaded, correct filtering/sorting, matching detail/product/size-to-bag behavior, and locale/bag persistence. Forward/reverse keyboard focus passed at 1024×700, 1440×900 and 390×844. Font alternatives were initially compared only in the external specimen; the later approved Golos Text choice is bundled locally and scoped to the gallery as described below.

## Selected catalog font

The user selected option B, Golos Text, for catalog shopping captions only. `Collection.tsx` imports the locally bundled 400-weight Fontsource files. The `--catalog-font` token is defined only on `.catalog-gallery`, and the product title uses that same token. Product names, prices, colors, size-selection controls and the detail caption use Golos Text. The wordmark, collection masthead, catalog/wishlist/orders navigation, language control and all other site text retain their existing font assignments. No root `--sans` or `--display` token was changed. The standalone comparison is no longer a pending font choice.

## 2026-12-03 controls and composition correction

Further user feedback removes the remaining filled gallery panel and image/caption rules entirely. One featured product now groups its exact close-up inside the same product article, with one factual caption/price. The remaining products form clear separate groups without decorative horizontal separators. Shared Dropdown owns language, sorting and delivery-directory choices; newsletter/footer use the original brand components and a native custom-styled consent control. The approved masthead and scoped catalog font remain intact. Current development rules supersede earlier exploratory palette/layout descriptions above.

## Controls correction verification

Final verification: 161 tests in 29 files, lint, typecheck, architecture, API freshness, formatting and production build pass. React Doctor 0.9.23 reports no new warnings or errors against HEAD, including untracked components. Chrome checks at 1440, 390 and 320 px confirm no overflow, transparent product stages, no image/caption rules, working animated language/sort menus and a 220 px original footer wordmark with 44 px copyright type. Forward/reverse keyboard checks pass at 1024x700, 1440x900 and 390x844. A mocked delivery directory inside the actual native checkout dialog verifies top-layer placement and that initially focusing the last of 15 choices scrolls it into view, without submitting an order. Close-ups crop entirely inside the original garment fabric, excluding the source background. Dropdown regression tests cover selected-value announcements and disabling/re-enabling without reopening. Newsletter tests preserve required consent, pending lock, retry and privacy behavior.
