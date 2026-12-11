# Apple Store inspired storefront

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

Reference inspected on 2026-10-31: https://www.apple.com/store (official live page, browser screenshot and semantic structure). Observed compact global navigation, neutral #f5f5f7 surfaces, large dark/grey type, product-category rail, spacious rounded product cards and blue functional links.

User direction: apply that visual language to the existing Vieux Fou clothing store. Preserve the preceding request for plain Russian product names and normal shopping functions. Use the original logo and CLO garment photographs; no Apple branding, product artwork, slogans or font files are copied.

Design tokens before implementation: #f5f5f7 page, #ffffff surfaces, #1d1d1f text, #6e6e73 secondary type, #d2d2d7 borders, #0071e3 primary controls, #0066cc links. System typography (-apple-system/BlinkMacSystemFont/Segoe UI fallback), 12px global navigation, 17px body, 28px product names, 56–64px heading. Spacing 8/12/16/24/32/48/64px. Product cards 24px radius, pill controls, understated elevation; subtle functional hover feedback, no animated entrances or parallax, reduced-motion support.

Layout: compact nav with search disclosure, policy strip using loaded shipping configuration, large plain store heading, category thumbnails, catalog toolbar with expandable filters, generous two-column cards (one on narrow screens), quieter newsletter/footer. The four real products form a balanced 2×2 layout; photography keeps its natural proportions. Existing product dialog, cart and checkout receive matching typography, surfaces and controls. API, backend, persistence and cart/request-key semantics are unchanged.

Implementation/verification: maintain focused feature boundaries; keep async catalog/config loading in parallel and preserve saved selections on errors. Run client lint/types/tests/architecture/API snapshot/build, changed-code React Doctor, independent review and real desktop/mobile browser search/filter/gallery/cart/checkout checks. Save current screenshots. No publishing or deployment.

## Verified result

22 client tests passed, including a new keyboard Tab regression: leaving the search disclosure closes it without stealing focus or covering the next control. Lint, types, architectural boundaries, vendored OpenAPI freshness, formatting and the production build passed. Changed-code React Doctor: 100/100, no findings. Independent review's search focus-leave issue was corrected and rechecked; no remaining material findings.

Browser verification covered search submission, retained query feedback and clearing, Escape/focus restoration, Tab through and out of search to favorites/cart/delivery, expandable filters and size selection/reset, responsive 390px layout, product selection, adding a size to the cart, delivery total and entry to the checkout form. Test cart item was removed; no new order was submitted in this visual pass. Backend code/data/API contracts were not changed.

Manual anti-slop review: 1/10 slop, 8/10 distinctiveness for this requested direction. Rounded cards, blue pill controls, neutral surfaces and system type are intentional Apple Store references; Vieux Fou's actual outlines and garment renders supply the product identity. No fabricated seller/review/stock/discount claims were added. Main trade-off: original CLO renders retain their grey backgrounds; they were not altered or replaced with generated garments.

Current screenshots: `D:/vieux-fou/docs/screenshots/07-apple-store.jpg` (full page) and `08-apple-mobile.jpg`. Preview: http://127.0.0.1:5173. No remotes, upload, push or deployment were used.
