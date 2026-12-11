# Checkout feature

## Receipt validation

`api/orders.ts` treats receipts as untrusted JSON. Before clearing the bag, a real checkout must confirm status `placed`, the requested payment method, the exact selected carrier/city/branch IDs, submitted variants/merged quantities, nonnegative integer prices, matching totals and a valid timestamp. Server prices and the delivery snapshot remain authoritative. Legacy demo receipts remain readable by the legacy API path; the checkout form always submits real delivery and payment selections.

## Directories and selection

`api/commerce.ts` owns the live delivery/payment contracts and runtime validation. Every request uses the shared `api` transport. Missing option entries are unavailable; missing credentials do not produce sample places or successful payments. Country is fixed to Ukraine. The form uses semantic fieldsets, labeled radio controls, search inputs and shared Dropdown choices with bounded pages. Search is debounced by 300ms; old timers and requests are cancelled and late results ignored. Carrier and city changes reset dependent selections. Free typing cannot authorize submission.

## Submission and recovery

- `useCheckout` owns customer input, selection, a request UUID and a synchronous in-flight lock.
- Before the first order POST, its UUID alone is saved under `vf-checkout-pending-v1`.
- If this write is blocked, checkout does not send the order.
- An unknown response, conflict or reload restores the UUID and looks up `/orders/receipt`; it never silently switches keys or posts another order.
- A lookup 404 remains uncertain because the original write may still be in flight.
- The localized recovery panel offers another lookup or explicit abandonment with that warning.
- Definitive validation errors release the pending key; ordinary pre-submit edits and returning to the bag start a fresh key.
- A saved receipt clears the bag once; subsequent payment failures retry only `/payments/session` for that same request ID.
- The pending UUID is removed only after the validated public receipt and request capability have been saved successfully.
- Receipt recovery validates `placed` status, delivery/payment fields and totals; same-session recovery also confirms the original method/delivery selection.
- It clears the current bag only when its exact variants/quantities match the recovered order.
- An unrelated new bag is preserved.
- The receipt and minimal request capability are kept in sessionStorage for reload/bank return, with explicit public field projection and no customer/contact input or bank credentials.
- Payment state is never restored as paid from storage or return query parameters.
- Ordinary dismissal retains the pending-order resume pointer.
- Continuing shopping after COD/confirmed payment clears it; a populated bag offers an explicit new-order action to replace the pointer without deleting the saved server order.

## Payment handoff and status

`OrderSuccess` separates saved-order acknowledgement from bank payment state. Monobank uses a validated HTTPS link on `pay.mbnk.biz`; LiqPay uses a hosted HTML POST form to `www.liqpay.ua`, containing only the bank data/signature fields. Card details never enter this app. Pending/creating status is polled at most eight times, three seconds apart, with cancellation on cleanup and a manual refresh control. Missing bank sessions can be resumed without creating another order. A failed invoice with supplied checkout reopens that same bank handoff, including after polling; it does not loop through session creation. Expired invoices instead show refresh/contact guidance and no invoice retry. Expired, reversed and reconciliation-required states never reuse an old handoff. COD is explicitly due on receipt; carrier transfer fees are explained without invented prices. Shipping totals still come from StoreConfig.

## Presentation

The design follows the existing editorial drawer: current paper/ink/muted/line tokens (including the active theme), Manrope field text and Cormorant receipt headings, straight borders, 8/12/16/24px spacing, visible focus, labeled 44px choices and no additional decorative motion. Native controls retain keyboard behavior; search and selection are distinct actions. The shared Dropdown owns keyboard navigation and top-layer placement; checkout owns querying and pagination.

## Verification

Tests cover malformed/mismatched receipts, totals, merged variants, order locking and network retry, real directory selection/reset, missing keys, stale search cancellation, bank URL/form validation, separate payment retry, minimal session restore, lost-response lookup recovery, unknown-ID blocking/explicit abandonment, unrelated-bag preservation, failed/expired invoice behavior, numeric pagination, COD semantics and bounded polling/cleanup. `widgets/cart` composes this feature with cart state through props and callbacks; it never imports the sibling cart feature.
