# Ukrainian / English and the logo companion

The user requested Ukrainian and English and rejected EB Garamond as insufficiently close to the logo. This update supersedes the language and typography sections of the earlier boutique/mist preview notes.

## Languages

`src/shared/i18n/locale.ts` owns the `uk | en` selection and `vf-locale-v1` persistence. Unsupported saved values fall back to Ukrainian. Storage failure does not prevent switching. `useI18n()` uses `useSyncExternalStore`; switching does not remount the shop, refetch data, or clear local state. There is no new runtime localization dependency.

UK / EN is available only in the storefront header through the shared Dropdown; native dialogs have no language controls. Document language, title and description follow the selection. Translation covers the collection, navigation, wishlist, search, filters, sorting, all four current products (name/color/description/fit/composition), galleries, size guide, bag, checkout, success/error states, newsletter, privacy/delivery/about information, loading and motion controls. Product IDs, API types, prices, order payloads and persisted cart/favorite formats are unchanged. Customer-entered content is never translated. Prices use `uk-UA` or `en-GB` grouping with the existing ₴ currency.

The dictionary stores Ukrainian/English pairs using existing source copy as legacy lookup keys. Russian is not a selectable locale. The server retains its existing source copy; the client translates known catalog text at display time. Add both translations before introducing any new catalog copy. Unknown server errors use a translated generic message. Requests include `Accept-Language` for future server integration, without requiring server changes now.

Search indexes displayed language and original source data, retaining compatibility with old queries. Filtering and sorting use original IDs, categories and numeric values. No machine translation runs at runtime.

## Type

The outlined SVG wordmark remains unchanged. Its exact source font cannot be confirmed from the available outlines. **Cormorant Garamond Light (300)** is the new visual approximation for large headings: finer strokes, narrower capitals and more space between letters. Secondary display text uses 400. Catalog captions use locally bundled Golos Text scoped to the gallery; Manrope 400/500/600 remains the general UI font. The collection heading uses uppercase; its English phone size scales down to avoid touching the illustration.

`@fontsource/cormorant-garamond` is pinned to 5.3.0, served locally with `font-display: swap`. It includes Latin, Cyrillic and Cyrillic extended subsets; see [Fontsource metadata](https://github.com/fontsource/font-files/blob/main/fonts/google/cormorant-garamond/metadata.json). The source project is [Cormorant](https://github.com/CatharsisFonts/Cormorant). The license copy is `public/Cormorant-Garamond-LICENSE.txt`. EB Garamond has been removed from runtime imports and dependencies; its old license is retained as historical material.

## Historical verification — 2026-11-01

The observations below describe that dated version, including its former dialog language controls. Current controls follow the rules above; do not use these test counts as current acceptance.

Tests cover default/persisted locale, interpolation, translated product/category search, whole-page English without Cyrillic copy, HTML language/title, language changes inside product/checkout dialogs, retained size/bag/customer data and price formatting. Existing commerce/animation tests expect Ukrainian by default. Earlier Russian screenshots are historical.

Final checks on 2026-11-01: 44 tests passed; lint, architecture, API contract, TypeScript, formatting and production build passed. Full React Doctor remains 91/100 with only the pre-existing native dialog backdrop-handler warning. Browser checks confirmed both locales at phone size, English persistence after reload, retained selected size when switching within the product dialog, no horizontal overflow at 360/390/1280px and no console warnings/errors. Screenshots in the parent workspace: `docs/screenshots/24-home-uk-cormorant-mobile.jpg`, `25-home-en-cormorant-mobile.jpg`, `26-product-en-mobile.jpg`, `27-home-uk-cormorant-desktop.jpg`.
