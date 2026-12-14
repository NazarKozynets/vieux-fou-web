# Ukrainian / English and the logo companion

The user requested Ukrainian and English and chose a display face closer to the logo. This guide supersedes the language and typography sections of the earlier boutique/mist preview notes and the earlier Golos Text treatment of catalog captions.

## Languages

`src/shared/i18n/locale.ts` owns the `uk | en` selection and `vf-locale-v1` persistence. Unsupported saved values fall back to Ukrainian. Storage failure does not prevent switching. `useI18n()` uses `useSyncExternalStore`; switching does not remount the shop, refetch data, or clear local state. There is no new runtime localization dependency.

UK / EN is available only in the storefront header through the shared Dropdown; native dialogs have no language controls. Document language, title and description follow the selection. Translation covers the collection, navigation, wishlist, search, filters, sorting, all four current products (name/color/description/fit/composition), galleries, size guide, bag, checkout, success/error states, newsletter, privacy/delivery/about information, loading and motion controls. Product IDs, API types, prices, order payloads and persisted cart/favorite formats are unchanged. Customer-entered content is never translated. Prices use `uk-UA` or `en-GB` grouping with the existing ₴ currency.

The dictionary stores Ukrainian/English pairs using existing source copy as legacy lookup keys. Russian is not a selectable locale. The server retains its existing source copy; the client translates known catalog text at display time. Add both translations before introducing any new catalog copy. Unknown server errors use a translated generic message. Requests include `Accept-Language` for future server integration, without requiring server changes now.

Search indexes displayed language and original source data, retaining compatibility with old queries. Filtering and sorting use original IDs, categories and numeric values. No machine translation runs at runtime.

## Type

The original outlines define the SVG wordmark. Cormorant Garamond is its display companion for titles and portrait headings. Manrope serves the interface, including the catalog captions, compact product previews and the copyright beside the footer monogram. The collection heading keeps its responsive title-case styling and masthead behavior.

| Role                                             | Face               | Mobile under 768px | Desktop from 768px | Weight                                     |
| ------------------------------------------------ | ------------------ | ------------------ | ------------------ | ------------------------------------------ |
| Collection heading                               | Cormorant Garamond | 24–40px            | 42–62px expanded   | 300                                        |
| Main navigation                                  | Manrope            | 10px               | 11px               | 400                                        |
| Category rail                                    | Manrope            | 14px               | 14px               | 400 / 600 selected                         |
| Catalog toolbar, sort options and filter choices | Manrope            | 12px               | 14px               | 400 / 500 selected sort / 600 search label |
| Language, metadata, help and footer controls     | Manrope            | 12px               | 12px               | 400 / 500 selected language option         |
| Body, form labels and actions                    | Manrope            | 14px               | 14px               | 400 / 500 primary action / 600 group label |
| Editable fields                                  | Manrope            | 16px               | 16px               | 400                                        |
| Compact product title and checkout totals        | Manrope            | 18px               | 18px               | 500 title / 600 total                      |
| Product price in listings, previews and bag rows | Manrope            | 14px               | 14px               | 500                                        |
| Newsletter heading                               | Manrope            | 22px               | 22px               | 400                                        |
| Portrait and purchase-dialog titles              | Cormorant Garamond | 28px               | 36px (dialog)      | 400                                        |
| Receipt heading                                  | Cormorant Garamond | 24px               | 28px               | 400                                        |

Mobile and desktop sizes share tokens in [`src/app/storefront-type.css`](../src/app/storefront-type.css). Keep editable fields at 16px or larger to avoid focus zoom on iOS. Control hit areas follow the existing component dimensions.

`@fontsource/cormorant-garamond` is pinned to 5.3.0, served locally with `font-display: swap`. It includes Latin, Cyrillic and Cyrillic extended subsets; see [Fontsource metadata](https://github.com/fontsource/font-files/blob/main/fonts/google/cormorant-garamond/metadata.json). The source project is [Cormorant](https://github.com/CatharsisFonts/Cormorant). The license copy is `public/Cormorant-Garamond-LICENSE.txt`. EB Garamond has been removed from runtime imports and dependencies; its old license is retained as historical material.

## Historical verification — 2026-11-01

The observations below describe that dated version, including its former dialog language controls. Current controls follow the rules above; do not use these test counts as current acceptance.

Tests cover default/persisted locale, interpolation, translated product/category search, whole-page English without Cyrillic copy, HTML language/title, language changes inside product/checkout dialogs, retained size/bag/customer data and price formatting. Existing commerce/animation tests expect Ukrainian by default. Earlier Russian screenshots are historical.

Final checks on 2026-11-01: 44 tests passed; lint, architecture, API contract, TypeScript, formatting and production build passed. Full React Doctor remains 91/100 with only the pre-existing native dialog backdrop-handler warning. Browser checks confirmed both locales at phone size, English persistence after reload, retained selected size when switching within the product dialog, no horizontal overflow at 360/390/1280px and no console warnings/errors. Screenshots in the parent workspace: `docs/screenshots/24-home-uk-cormorant-mobile.jpg`, `25-home-en-cormorant-mobile.jpg`, `26-product-en-mobile.jpg`, `27-home-uk-cormorant-desktop.jpg`.
