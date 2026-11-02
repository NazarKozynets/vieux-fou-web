# Existing component catalog

Paths below are relative to this repository. Common controls retain visible focus, localized names and the existing 44px target conventions. Check the source props before reusing a component.

| Capability                | Source                                              | Use / limitation                                                                                                                                    |
| ------------------------- | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Native modal/dialog shell | `src/shared/ui/Modal.tsx`                           | `title`, `onClose`, children; `dismissible={false}` during submission. Handles Escape/backdrop, scroll lock, focus restoration and top-layer loader |
| Brand interface icons     | `src/shared/ui/BrandIcon.tsx`                       | `name`, optional `size`/`filled`; decorative SVG. The containing button supplies its accessible name                                                |
| Shared network indicator  | `src/shared/ui/RequestLoader.tsx`                   | No local pending prop. Reads the shared counter; do not create feature-specific default spinners                                                    |
| Locale menu               | `src/shared/i18n/LanguageSwitch.tsx`                | Specialized UK/EN control with keyboard navigation; not a generic menu component                                                                    |
| Product card              | `src/entities/product/ui/ProductCard.tsx`           | Product, favorite state and callbacks; image dimensions and loading priority are already handled                                                    |
| Product dialog            | `src/entities/product/ui/ProductDetail.tsx`         | Product/config and purchase callbacks; retain selected size and current server delivery terms                                                       |
| Catalog composition       | `src/features/catalog/ui/Collection.tsx`            | Filters/results/category composition. Categories come from the full loaded catalog                                                                  |
| Catalog controls          | `src/features/catalog/ui/CatalogFilters.tsx`        | Controlled product-specific filters, not a shared form toolkit                                                                                      |
| Checkout form             | `src/features/checkout/ui/CheckoutForm.tsx`         | Customer fields and pending state; submitted selection is locked by `useCheckout`                                                                   |
| Cart composition          | `src/widgets/cart/Cart.tsx`                         | Composes cart and checkout without sibling-feature imports                                                                                          |
| Static 3D viewer          | `src/features/fitting-preview/ui/FittingViewer.tsx` | Optional page feature, renders on demand and disposes resources; no local preparation-service dependency                                            |

Example from a feature/component allowed to depend on `shared`:

```tsx
import { Modal } from '../../../shared/ui/Modal';

<Modal title={t('Оформление заказа')} onClose={onClose} dismissible={!pending}>
  {children}
</Modal>;
```

The dialog already provides a close button. There is currently no shared generic dropdown, button or text-field React component. Ordinary controls use semantic HTML and existing classes; do not claim those components exist or introduce a UI framework to fill the catalog.
