# Client module map

| Area                     | Owns                                                                                 | Must not own                                                             |
| ------------------------ | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------ |
| `app`                    | Storefront root entry and global styles                                              | API persistence/business rules                                           |
| `pages/storefront`       | Loading/cancellation/retry, overlays, composition and successful-load reconciliation | A second HTTP transport or copied shipping policy                        |
| `widgets/brand`          | Header/footer and informational content                                              | Product data ownership                                                   |
| `widgets/brand-motion`   | One actor's scene clock and preference controller                                    | Page-wide scroll listeners, a second actor or request activity           |
| `widgets/cart`           | Composition of bag and checkout features                                             | Independent copies of their state/rules                                  |
| `widgets/storefront`     | Shared catalog/wishlist/history masthead and section navigation                      | Order storage, payment truth or another animation timeline               |
| `features/order-history` | Local saved-order list, receipt details and empty state                              | Repricing old orders or inferring paid/dispatched state                  |
| `entities/order`         | Validated public receipt projection and bounded browser history                      | Contact data, payment capabilities or bank form credentials              |
| `features/catalog`       | Parallel catalog/config reads, localized search/filter/sort, collection controls     | Saving orders or deriving categories from filtered results               |
| `features/cart`          | Versioned local bag, quantity constraints and bag line/summary UI                    | Customer fields or authoritative server totals                           |
| `features/checkout`      | Submission lock/key, customer fields, validated receipt and success                  | Persisting contact data in browser storage or importing the cart feature |
| `features/favorites`     | Local selected product IDs                                                           | Server data or catalog ownership                                         |
| `features/newsletter`    | Consent form, pending/error/success and subscription API call                        | Email delivery                                                           |
| `entities/product`       | Product types/presentation, category helpers and product gallery                     | Cross-feature orchestration                                              |
| `shared`                 | HTTP/activity, i18n, common UI, storage/money and generated contracts                | Product/business rules or imports upward                                 |

For a UI addition, find its existing owner, consult [components](components.md), then compose through callbacks/props from a higher layer. For a network change use the shared transport. For a consequential response change add runtime validation in its owning feature and update the vendored contract deliberately.

Native dialog keyboard/backdrop/focus behavior, pending checkout locks and mascot scene timing already have tests. Preserve them when extracting code. The actor's timing algorithm lives in `widgets/brand-motion/scene.ts`, separately from DOM rendering; keep one monotonic timeline and one preference owner.

The catalog gallery's editorial composition stays in `features/catalog/ui/CatalogResults.tsx`; product asset metadata stays in `entities/product/model/catalog-presentation.ts`. Default featured browsing may insert one matching detail. Active filters, search, price sorting and wishlist use only shopping results.
