# Catalog feature

`api/catalog.ts` starts products/configuration reads together and validates shipping configuration. The page owns loading, cancellation, retry and reconciliation of saved selections after successful loading.

`model/filter-products.ts` is a pure localized filter/sort; it does not mutate the loaded list. Cheap category/size/price/favorite checks precede search work. Empty queries do not translate/normalize every product. `ui/Collection` owns controlled filters and composes the product-specific controls/results.

Categories come from all loaded products, not the filtered result. The four-product MVP returns a complete list; pagination/virtualization requires measured pressure and an explicit behavior/API design. The 100/1000-product browser fixtures measure current client limits without changing production catalog data.

Tests cover localization, combined constraints, numeric boundaries, ordering and nonmutation. The separate benchmark writes ignored local timing artifacts; do not turn hardware-specific timings into brittle unit assertions.

The object gallery uses one shared surface and keeps the authoritative filtered/sorted product order. Only the default unfiltered featured view may include one matching product detail after the first pair, with at least three visible products. The insert is omitted in wishlist and constrained results. Dedicated CSS owns responsive staging; product source-to-cutout metadata and original-image fallback belong to the product entity.

Product details show the catalog cover first, with additional photos in their saved order. A cover repeated in an older gallery appears once. Uploaded photos use numbered controls, and longer galleries keep those controls reachable in a scrolling row.
