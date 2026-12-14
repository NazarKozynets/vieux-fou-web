# Existing component catalog

Paths below are relative to this repository. Common controls retain visible focus, localized names and the existing 44px target conventions. Check the source props before reusing a component.

| Capability                | Source                                       | Use / limitation                                                                                                                                    |
| ------------------------- | -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Native modal/dialog shell | `src/shared/ui/Modal.tsx`                    | `title`, `onClose`, children; `dismissible={false}` during submission. Handles Escape/backdrop, scroll lock, focus restoration and top-layer loader |
| Brand interface icons     | `src/shared/ui/BrandIcon.tsx`                | `name`, optional `size`/`filled`; decorative SVG. The containing button supplies its accessible name                                                |
| Shared network indicator  | `src/shared/ui/RequestLoader.tsx`            | No local pending prop. Reads the shared counter; do not create feature-specific default spinners                                                    |
| Locale menu               | `src/shared/i18n/LanguageSwitch.tsx`         | UK/EN wrapper around the shared Dropdown; keeps document language and storage behavior                                                              |
| Product card              | `src/entities/product/ui/ProductCard.tsx`    | Product, favorite state and callbacks; image dimensions and loading priority are already handled                                                    |
| Product dialog            | `src/entities/product/ui/ProductDetail.tsx`  | Product/config and purchase callbacks; retain selected size and current server delivery terms                                                       |
| Catalog composition       | `src/features/catalog/ui/Collection.tsx`     | Filters/results/category composition. Categories come from the full loaded catalog                                                                  |
| Catalog controls          | `src/features/catalog/ui/CatalogFilters.tsx` | Controlled product-specific filters, not a shared form toolkit                                                                                      |
| Checkout form             | `src/features/checkout/ui/CheckoutForm.tsx`  | Customer fields and pending state; submitted selection is locked by `useCheckout`                                                                   |
| Cart composition          | `src/widgets/cart/Cart.tsx`                  | Composes cart and checkout without sibling-feature imports                                                                                          |

Example from a feature/component allowed to depend on `shared`:

```tsx
import { Modal } from '../../../shared/ui/Modal';

<Modal title={t('Оформление заказа')} onClose={onClose} dismissible={!pending}>
  {children}
</Modal>;
```

The dialog already provides a close button. The shared single-choice dropdown is `src/shared/ui/Dropdown.tsx` with `dropdown.css`; language, sorting and checkout directories use it. Its controlled interface is `label`, `value`, `options`, `onChange`, optional `placeholder`, `disabled`, `align`, `minWidth`, `className` and `triggerClassName`. Options carry `value`, `label`, optional `lang`/`disabled`. It renders accessible radio menu choices, preserves both open/close transitions, and uses native top-layer popovers with a non-popover fallback. There is still no shared generic button or text-field component; use semantic HTML and current classes.

`src/widgets/storefront/StorefrontContent.tsx` composes catalog, wishlist and local
order history under one full title scene and navigation. Keep the single actor in
the page owner; do not add a second character to a view. Catalog filters stay
mounted while history is shown. `src/features/order-history/ui/OrderHistory.tsx`
owns saved-price receipt rows and native disclosure details; see
[wishlist/history rules](wishlist-order-history.md).

Checkout-specific searchable lists live in `src/features/checkout/ui/PlacePicker.tsx`.
Reuse them within checkout for city/branch results: shared Dropdown choices, bounded lists,
keyboard selection, query cancellation and pagination are already handled. Directory
fetching and selection remain checkout-owned, rather than moving into the shared control. The bank handoff and saved
order/payment states are composed by `OrderSuccess.tsx`; never substitute browser
return parameters for server-confirmed payment status.

The catalog object gallery reuses `ProductCard` with a source-image-specific transparent artwork mapping in `entities/product/model/catalog-presentation.ts`. A failed derivative uses the original product image. `features/catalog/ui/CatalogDetail.tsx` owns the occasional actual-product close-up and delegates selection upward; it is not a generic marketing card. See [gallery trial and asset provenance](catalog-gallery.md).

Catalog close-ups are passed into the owning ProductCard detail slot and remain inside the same product article. The newsletter uses a styled native checkbox and enables submission after consent. Both the newsletter and footer link to the privacy page at `/privacy`. The footer pairs the original monogram with a copyright line in the interface font.
