# Plain storefront redesign

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

Historical design pass. Plain naming and shopping behavior remain; current visual styling follows the user's later Apple Store direction in [apple-store-design.md](apple-store-design.md).

User direction: a regular clothing marketplace/catalog, plain product names, no ceremonial French labels, editorial slogans or campaign sections. Single-brand catalog with the existing assets and actual products; no invented sellers, discounts or reviews.

Visual direction: consumer shopping utility. Compact logo/search/cart header, category navigation, left filter rail, aligned product grid, simple informational footer. Products and prices appear on the first screen. On mobile, two product columns, full-width search and a toggle for filters.

Tokens before implementation: white surfaces, light grey #f6f6f5 page, #222222 text, #666666 secondary text, #dededb borders, brand oxblood #54252f for active states and primary actions. Manrope throughout (14px controls/body, 20px price, 28px catalog heading); original outlined logo remains artwork. Spacing 4/8/12/16/24/32px. 4px controls, no decorative shadows, 1px borders, Lucide line icons. Hover/focus feedback only, reduced-motion fallback, no scroll reveals.

Behavior: preserve catalog/config parallel loading, cart persistence and idempotent checkout. Add combined query/category/size/price filters and price sorting, with honest empty/loading/error states and reset controls. Keep the API shape, IDs/slugs, prices, asset URLs and stored receipts unchanged; update catalog display names/descriptions at the existing static adapter.

Implementation plan: add behavior checks for combined filters; replace editorial page/header/card composition; simplify remaining dialog/checkout copy and typography; update catalog content; verify both repositories, keyboard/mobile/catalog/checkout in the browser; capture current screenshots. Keep Clean/Onion boundaries and generated OpenAPI contract intact.

## Result and verification

Implemented the catalog-first layout, plain Russian product names, persistent header search, combined size/price/category filters, favorites and price sorting. Removed the campaign/atelier sections, French headings, editorial copy and unused Garamond/Oswald packages. Original brand SVGs and CLO renders remain in use. Aligned equal-weight product cards are intentional for product comparison and match the user's marketplace request.

Client: 21 tests, lint, typecheck, import boundaries, offline API freshness, build and formatting passed. Changed-code React Doctor reached 100/100 after extracting result/loading/error/empty rendering into CatalogResults. Server: 17 tests, lint, types, import boundaries, build, OpenAPI freshness and real HTTP/SQLite smoke passed. Two supported saved catalog-order requests were retried through the real API after renaming: original receipts returned without duplicates. Persisted receipts were not rewritten.

Browser checks covered search with е/ё, combined price filtering, empty/reset states, size filtering, mobile filter visibility and two-column layout, gallery/size/cart and successful demo checkout for 1,950 UAH. Separate navigation/submit button keys prevent entering checkout from triggering validation of the newly mounted form. The product-image focus indicator was verified by keyboard (visible 3px inset outline). Independent review findings on saved-order retries and focus visibility were resolved.

Manual anti-slop review: 0/10 slop, 7/10 distinctiveness. White/grey utility surfaces, the real wordmark/monogram, actual garment renders and brand oxblood create the identity; no promotional hero, invented reviews/discounts, gradient decoration or motion effects were added. Font hierarchy serves browsing and price comparison. Remaining limits are the existing demo checkout, preliminary garment measurements and unconnected payment/shipping/email services.

Screenshots are stored outside the repositories in `D:/vieux-fou/docs/screenshots/05-marketplace.jpg` and `06-marketplace-mobile.jpg`. Local preview remains `http://127.0.0.1:5173`. No remote, upload or deployment was performed.
