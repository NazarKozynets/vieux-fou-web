# Storefront rules

Current rules extracted from AGENTS.md. Read only when the task touches this area.

## Brand shell and icons

- The header has no search field, search trigger or shipping announcement strip. Keep the compact language control, original centered logo, wishlist and bag. Search belongs inside expandable catalogue filters, with the existing shared query/reset behavior.
- On desktop viewports at least 1024px wide and 600px high, pin the storefront masthead (header, title, scenery and the single actor) for catalog, wishlist and order history alike. With motion enabled, use the scroll timeline to reduce its height from 380px to 216px as the visitor scrolls. Reserve the expanded height in the layout and offset content anchors by the visible height. Keep ordinary hero scrolling on mobile and short windows. Wishlist uses the same intro as the catalog.
- Common intro, about copy and metadata must not promise specific product types before release. Product-specific names/details remain factual. Derive category choices from the full API product list, never the filtered result or a fixed visible list; absent categories stay hidden, and an unavailable selected category falls back to all.
- Show actual StoreConfig delivery costs/thresholds only in product/purchase/delivery-information contexts. Never invent a fallback price or show free-shipping promises in the general header.
- Use `shared/ui/BrandIcon.tsx` for interface glyphs. Geometry is handwritten SVG informed by `docs/design/gothic-icons-study-01.png`; the generated PNG is a design reference, not a sprite. Keep currentColor, decorative aria-hidden SVGs, labeled 44px controls and visible focus. Do not reintroduce a mixed Lucide set.

## Languages and typography

- Exactly two storefront locales: `uk` and `en`. Ukrainian is the default; `vf-locale-v1` persists the selection. Keep a custom UK / EN dropdown only in the storefront header; native dialogs have no language controls.
- All visible copy, accessible labels, product names/descriptions/colors/fit/care, errors and notices must have Ukrainian and English versions in `src/shared/i18n/messages.ts`. Use `useI18n()` in UI, never a DOM text-replacement pass. Existing Russian strings are legacy lookup keys/API source data, not a supported UI locale. Add both translations when introducing copy or products; do not publish untranslated catalog records.
- Switching language must preserve product/size selection, filters, bag, favorites and entered customer fields. Do not remount the application or refetch the catalog just to switch language. Localize search text, document language/description and price formatting; keep document.title exactly VIEUX FOU in every locale; keep UAH as the currency.
- Keep API/storage data unchanged. Map known server error messages through the dictionary; use a translated generic error for unknown responses rather than displaying an arbitrary server-language string.
- The original outlined SVG wordmark is authoritative. Its exact typeface is unconfirmed. The current companion is locally hosted **Cormorant Garamond 300/400**, replacing EB Garamond at the user's request. Use light, spaced uppercase for the collection heading. Catalog captions use locally bundled Golos Text, scoped to the gallery; Manrope remains the general UI face. Never apply catalog font changes to the approved header/navigation. Do not claim the companion is the original logo font.

Details: [languages-and-type.md](../languages-and-type.md).

## Shared choice controls and catalog composition

- Use `shared/ui/Dropdown.tsx` for single-choice dropdowns, including header locale, catalog sorting and checkout city/branch selection. Reuse its trigger, option, selected-state and motion styles; do not add another native select or feature-specific popup for the same interaction. Search and pagination remain owned by the calling feature.
- Dropdowns must have closed-trigger hover, clear selected-radio distinction, option hover without filled rectangular rows, visible keyboard focus, arrow/Home/End/typeahead navigation, Escape/outside dismissal and focus restoration. Opening and closing both animate; keep closing content mounted until the CSS transition ends. Use transform/opacity, top-layer placement and a reduced-motion opacity treatment. Measure placement only while open and keep it within the viewport, including native dialogs.
- Catalog products sit on the existing page background, with no separate filled panel or decorative horizontal rules between image and caption. Each actual product owns its image, factual caption/price and optional close-up in one article. Never present a close-up as another priced product. Do not add visible index numbers, brand eyebrows or invented slogans.
- Newsletter consent keeps a real required checkbox with custom checked/hover/focus/disabled treatment and a large clickable label. Preserve pending/error/retry/privacy behavior and the accurate availability notice; do not use a browser-default checkbox or a generic large boxed form.
- Footer identity is original Monogram, copyright/year and the original outlined Wordmark (`Wordmark` component), in that order. Use the actual VIEUX FOU artwork, never a text substitute or CSS uppercase transformation. Keep the wordmark at its intended display size and enlarge copyright/year to match its visual height; wrap the group on phones rather than shrinking the logo. Preserve information links and the existing background-motion switch.
