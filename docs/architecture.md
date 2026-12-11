# Frontend architecture

Dependency direction: `app → pages → widgets → features → entities → shared`.
For each slice's ownership use the [module map](modules.md); for existing controls use [components](components.md). Do not introduce backend repository/use-case layers into frontend slices.

## Composition and transport

The storefront page owns catalog/config loading, overlays, selected product and navigation. Widgets compose sibling features through props/callbacks. BrandMotion owns one actor and its clock; StorefrontContent shares the masthead across catalog, wishlist and local order history.

All requests use `shared/api/http.ts`, including timeout/cancellation and the shared request activity counter. Catalog and store config load concurrently. Reconcile stored cart/favorites only after a successful load; failure/cancellation preserves existing selections. Server StoreConfig supplies shipping; unavailable config never authorizes invented prices or checkout totals.

## Order and payment boundaries

- The checkout feature owns customer input, submission lock, private request UUID, runtime receipt validation and recovery. The cart widget composes it with bag state.
- Save the pending request UUID before submitting. Ambiguous responses, conflicts and reloads recover that request through receipt lookup; they do not silently create another order or request key. A lookup 404 may still race the original write. Explicit abandonment is a user action with that uncertainty explained.
- Clear the bag only after validating the saved purchase receipt. Recovery clears it only when exact variants/quantities match; preserve an unrelated new bag.
- Customer input is never stored in the browser. Session storage keeps only a projected receipt and minimal recovery capability. Local order history is a bounded public receipt projection, not a server-backed account or payment/shipment status.
- Browser return parameters and stored receipts never establish payment. Bank state comes from the server; payment retries reuse the saved order/invoice.

The complete consequential rules and tests live in the [checkout owner](../src/features/checkout/README.md). Keep these rules with that owner instead of duplicating its implementation in every architecture document.

## Enforcement

`npm run check:architecture` parses static imports, re-exports, dynamic imports and require calls. It rejects upwards/sibling slice imports, source escapes, old shared-package/server imports and workspace/file/link dependencies. Shared HTTP, i18n and controls cannot depend on product/business slices. See [development](development.md) for verification commands and the [API contract workflow](api-contract.md) for independent upgrades.
