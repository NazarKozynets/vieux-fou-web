# Wishlist and local order history

Catalog, wishlist and order history share `widgets/storefront/StorefrontContent.tsx`:
the same full-height title scene, fog background, typography, content width and
section navigation. All three use the existing single `BrandMotion` actor owned
by `StorefrontPage`; switching views does not remount or restart its timeline.
The previous compact wishlist layout has been replaced at the owner's request.

`?view=wishlist` and `?view=orders` open the respective view directly. Navigation
uses ordinary links with modified-click/new-tab support; browser Back restores
the selected view. Catalog filters stay mounted while history is open. Locale
changes preserve the current section and do not refetch the catalog.

## Local history

`entities/order/model/order-history.ts` owns a bounded, validated public receipt
projection in `vf-order-history-v1` (`{ version: 1, orders: [...] }`). It retains up
to 50 recent placed orders, deduplicates by order ID and sorts newest first. Same-tab
and other-tab updates notify the view. Malformed or unavailable storage remains safe.

Checkout remembers a receipt after successful creation/recovery. On storefront
startup the last valid checkout-session receipt is also copied into history, so
that previously saved order is available. Older orders that were never saved on
this device cannot be reconstructed without a separate account/history capability.

Only explicit public receipt fields are retained. Customer contacts, private request
UUIDs, bank form fields and tokens never enter this history. Existing checkout
session/resume storage keeps its own separate purpose and schema.

`features/order-history/ui/OrderHistory.tsx` shows saved line prices/totals and delivery
snapshots. Current catalog data supplies optional thumbnail images only: missing or
renamed products never erase or reprice historical orders. A native details element
reveals receipt contents with keyboard support. The view does not label an order
paid or dispatched based on a local receipt; current payment truth remains server-owned.

Clearing browser data removes this local list. No account, server order-list endpoint
or backend migration was added. The local preparation service is outside this task.

## Verification — 2026-11-03

168 client tests pass, including actor identity across views, direct history links,
browser Back, locale switches, saved prices, public-field projection, storage bounds,
subscriptions and checkout integration. Lint, formatting, TypeScript, dependency
boundaries, API freshness and the production build pass. Independent source/CSS/DOM
review found no actionable P1/P2 issues.

The restricted Windows environment blocks the default config bundler with spawn
EPERM. Tests passed with `npm exec vitest -- run --configLoader native --pool threads`;
the build passed with `npm run build -- --configLoader native`. The optional 3D
preview remains a separately lazy-loaded large chunk and emits the existing size warning.

React Doctor 0.9.22 was attempted from the cached package but failed to start a
subprocess with `spawn EPERM`; no new Doctor score is claimed. The diagnostic
failure report is ignored at `.cache/quality-review/storefront-views-doctor.json`.
The previously declined local-browser access was not requested again; visual browser
verification was not performed. Checks used source review and DOM behavior tests.
