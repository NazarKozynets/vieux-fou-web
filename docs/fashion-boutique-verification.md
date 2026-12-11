# Boutique redesign — verification

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

Verified locally on 2026-11-01 against the existing API at `127.0.0.1:3000` and client at `127.0.0.1:5173`. No publishing, backend changes or order/subscription writes were performed during the browser pass.

## Automated checks

- Baseline: 22 tests passed before UI changes. Final suite: 25 tests across 8 files passed.
- The new modal regression reproduced lost opener focus for Escape and close-button dismissal (both failed before the fix). Both now pass; the full suite is green.
- The new favorites navigation regression failed while the page scrolled past its only view heading. Favorites now scrolls to the collection heading; the regression and full suite pass.
- Lint, TypeScript, dependency boundaries, vendored OpenAPI freshness, formatting and production build passed.
- React Doctor final changed-code scan: 90/100, no new findings. A full scan identifies one pre-existing warning on the native dialog's backdrop click handler (`no-noninteractive-element-interactions`). The handler is unchanged, has an explicit close button and keyboard cancellation, and was verified with keyboard tests/browser checks. The earlier 100/100 scan covered fewer changed files, before `Modal.tsx` entered the scan; it was not a comparable whole-project baseline. No rule suppression or unrelated rewrite was added to improve the number.
- A separate read-only code reviewer found the favorites scroll issue, reviewed its fix and the modal cleanup, and reported no remaining important findings. API contracts, product data, storage schemas and server code are unchanged.

## Browser verification

| Viewport width | Columns | Horizontal overflow | Wordmark center offset |
| -------------- | ------- | ------------------- | ---------------------- |
| 360            | 2       | None                | 0px                    |
| 390            | 2       | None                | 0px                    |
| 768            | 2       | None                | 0px                    |
| 1280           | 4       | None                | 0px                    |
| 1440           | 4       | None                | 0px                    |
| 1920           | 4       | None                | 0px                    |

At 1440×900, the first image starts at 352.19px (requirement: no lower than 360px). At 390px, the product dialog is 390px wide without internal horizontal overflow, and its fixed close control is 44×44px.

Verified search submission with Enter, retained query/clear action, Escape closing search and returning focus, category selection, empty price-filter results, size selection/reset, descending-price sorting, favorite persistence after reload, empty favorites and returning to all products. Favorites heading remains visible after navigation (top 104px on phone).

Verified front/back gallery controls, size-required feedback, adding a selected size, cart quantity updates, server-driven 150₴ shipping and free shipping at 5400₴, item removal, and mobile checkout fields/demo notice. No order was submitted. Temporary cart/favorite entries created for verification were removed.

Verified native dialog Escape after the fix: focus returns to the original product-image trigger. Search Tab-leave behavior, checkout pending lock, ambiguous retry and invalid receipt behavior remain covered by the existing tests. Loading/configuration error persistence is covered by the existing storefront tests.

A temporary local QA server served the actual production build on port 5174. It rejected font requests and simulated a delayed 503 for newsletter POST requests; other writes were blocked. In the browser, subscription showed disabled pending controls, then the supplied error message and an enabled retry button. No email reached the real subscription endpoint. The QA server was stopped after verification.

Font file cmap checks found all characters in `VIEUX FOU Чёрная футболка Коллекция іїєґЁЙ ₴` in EB Garamond 400/500 and Manrope 400/500/600. Unicode-range declarations and local assets are bundled in the production build. The blocked-font production preview rendered readable Georgia/Arial text, preserved the original SVG logo and two-column layout, and had no horizontal overflow at 390px. Text contrast on paper: ink 13.75:1, wine 10.88:1, secondary 4.96:1, error 6.83:1. The normal storefront browser console had no warnings or errors in the final pass; the isolated QA preview intentionally returned font/subscription errors.

## Screenshots and visual review

Saved in the shared project output folder `D:/vieux-fou/docs/screenshots/`:

- `09-boutique-desktop.jpg`: final first screen of the desktop storefront, 1440×900 viewport.
- `10-boutique-mobile.jpg`: final full mobile storefront, 390×844 viewport.
- `11-boutique-cart.jpg`: desktop cart at the free-shipping threshold.
- `12-boutique-checkout-mobile.jpg`: mobile checkout.
- `13-boutique-product-mobile.jpg`: mobile product dialog.
- `14-boutique-font-fallback.jpg`: production build with font requests blocked.
- `15-boutique-newsletter-error.jpg`: simulated subscription failure, without subscriber writes.

Manual visual assessment: AI Slop 1/10, Distinctiveness 8/10. The original marks, warm palette, Garamond headings, unboxed garment grid and consistent commerce controls follow the approved direction. These are subjective review aids; screenshot inspection and the user's judgment take precedence. Remaining limitation: source render backgrounds and garment scale differ between images. No fake brand claims, new campaign imagery or generated garments were introduced.
