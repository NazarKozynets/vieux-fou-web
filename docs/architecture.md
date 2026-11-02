# Frontend architecture

The client uses frontend feature boundaries rather than backend repository/use-case abstractions. Imports point down this sequence:

```text
app → pages → widgets → features → entities → shared
```

- `app`: the application entry and global design styles.
- `pages/storefront`: composition, storefront loading lifecycle and navigation/overlay state.
- `widgets/brand`: header, campaign, atelier, footer and informational/mobile dialogs. `widgets/cart` composes cart and checkout features into the existing drawer.
- `features/catalog`: parallel catalog/store-config reads, search and collection controls. `cart`: validated local cart state and line/summary/shipping UI. `checkout`: request function, customer form, pending/error/receipt state and idempotent retry. `favorites` and `newsletter`: their respective local state and subscription request/UI. There is no separate search feature slice.
- `entities/product`: product-specific UI, category labels and product type exports.
- `shared`: HTTP transport, generated API declarations, public environment configuration, storage/money helpers and native dialog shell.

`npm run check:architecture` parses static imports, re-exports, dynamic imports and require calls using TypeScript. It rejects upwards dependencies, sibling slice imports, source escapes and references to the old shared package or server. It also rejects workspace/file/link dependencies. Features coordinate through their parent widget or page and callbacks, not by importing one another. This is an executable dependency rule, not a test that mirrors implementation text.

Catalog and shipping configuration start together with `Promise.all`. The page reconciles stored selections only after both succeed. Network, invalid configuration and cancellation paths leave stored cart/favorites intact. Cart and favorites keep the existing `vf-cart-v1` and `vf-favorites-v1` browser storage formats. Restricted browser storage is tolerated. Configuration comes only from `/store-config`; production client code does not duplicate server shipping constants. Product detail, cart and delivery information receive that same configuration. Without loaded configuration, checkout is disabled and totals are marked as pending rather than inventing shipping terms.

Checkout state is separate from cart rendering. A synchronous in-flight guard plus disabled fields/back/dismiss controls lock the submitted selection until the response. A validated saved receipt is required before the page clears the cart. A network error leaves the selection and request UUID available for an unchanged retry; editing customer details, returning to the bag, or a server conflict starts a new request key. Public receipts contain no customer contact details. Customer form data is not placed in browser storage.

Tests cover the existing cart validation/quantity cases and original gallery behavior, pending checkout dismissal lock, server-supplied shipping, load-error persistence, unusable configuration, malformed receipts and ambiguous-network retry. HTTP timeout and caller cancellation are combined. All feature requests use the same configured API base and timeout/error handling.
