# Checkout feature

`api/orders.ts` submits through the shared HTTP transport and validates the response as untrusted JSON. It requires the submitted variants/merged quantities, nonnegative integer prices, matching line/subtotals/totals and a valid timestamp before returning a receipt. Server prices remain authoritative; the client does not compare them to stale displayed prices.

`useCheckout` owns customer input, request UUID, synchronous in-flight guard, pending/error state and completion. An ambiguous network failure retains the UUID and selection for retry. Customer edits, returning to the bag or a conflict start a new key. Customer fields are not persisted in browser storage.

`ui` owns semantic form controls and result presentation. `widgets/cart` composes it with cart state; this feature does not import the sibling cart feature. Clear the selection only through successful validated completion.

Tests cover malformed/mismatched receipts, totals, merged variants, submission locks and ambiguous-network retry. Extend those scenarios when changing the contract.
