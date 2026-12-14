# Storefront rules

Current rules extracted from AGENTS.md. Read only when the task touches this area.

## Brand shell and icons

- Keep the compact language control, original centered logo, wishlist and bag in the header. The toolbar starts with Filters and, in the card view, sorting. The Cards / Scene control sits on the right. Categories are available in the expandable filters alongside price and size.
- On desktop viewports at least 1024px wide and 600px high, pin the storefront masthead (header, title, scenery and the single actor) for catalog, wishlist and order history alike. With motion enabled, use the scroll timeline to reduce its height from 380px to 216px as the visitor scrolls. Reserve the expanded height in the layout and offset content anchors by the visible height. Keep ordinary hero scrolling on mobile and short windows. Wishlist uses the same intro as the catalog.
- Common intro, about copy and metadata must not promise specific product types before release. Product-specific names/details remain factual. Derive category choices from the full API product list, never the filtered result or a fixed visible list; absent categories stay hidden, and an unavailable selected category falls back to all.
- Show actual StoreConfig delivery costs/thresholds only in product/purchase/delivery-information contexts. Never invent a fallback price or show free-shipping promises in the general header.
- The header wishlist and bag use the standard Feather shapes. Keep the original wordmark centered independently of the side controls. Use `shared/ui/BrandIcon.tsx` for custom storefront glyphs. Keep currentColor, decorative aria-hidden SVGs, labeled 44px controls and visible focus.

## Languages and typography

- Exactly two storefront locales: `uk` and `en`. Ukrainian is the default; `vf-locale-v1` persists the selection. Keep a custom UK / EN dropdown only in the storefront header; native dialogs have no language controls.
- All visible copy, accessible labels, product names/descriptions/colors/fit/care, errors and notices must have Ukrainian and English versions in `src/shared/i18n/messages.ts`. Use `useI18n()` in UI, never a DOM text-replacement pass. Existing Russian strings are legacy lookup keys/API source data, not a supported UI locale. Add both translations when introducing copy or products; do not publish untranslated catalog records.
- Switching language must preserve product/size selection, filters, bag, favorites and entered customer fields. Do not remount the application or refetch the catalog just to switch language. Localize the document language/description and price formatting; keep document.title exactly VIEUX FOU in every locale; keep UAH as the currency.
- Keep API/storage data unchanged. Map known server error messages through the dictionary; use a translated generic error for unknown responses rather than displaying an arbitrary server-language string.
- The original outlined SVG wordmark is authoritative. Use locally hosted Cormorant Garamond 300/400 for display titles and Manrope for interface text, including catalog captions. Match adjacent controls to the existing Filters control at each breakpoint. Keep the collection heading and primary navigation at their established sizes.

Details: [languages-and-type.md](../languages-and-type.md).

## Shared choice controls and catalog composition

- Use `shared/ui/Dropdown.tsx` for single-choice dropdowns, including header locale, catalog sorting and checkout city/branch selection. Reuse its trigger, option, selected-state and motion styles; do not add another native select or feature-specific popup for the same interaction. Search and pagination remain owned by the calling feature.
- Dropdowns use rounded rows with space between their hover and selected backgrounds. Keep clear selection, visible keyboard focus, arrow/Home/End/typeahead navigation, Escape/outside dismissal and focus restoration. Keep closing content mounted until the CSS transition ends. Use transform/opacity, top-layer placement and a reduced-motion treatment. Measure placement only while open and keep it within the viewport, including native dialogs.
- Catalog products sit on the existing page background. Use two compact columns with viewport-aware image heights below 1024px. Each actual product owns its image, factual caption/price and optional close-up in one article. Keep close-ups associated with the actual product.
- The catalog view switch moves one selected indicator between the two options. Keep keyboard focus visible, avoid a second hover indicator on inactive options and respect reduced motion.
- Newsletter consent uses a required checkbox with a large clickable label and custom checked, hover, focus and disabled states. Enable submission only after consent, preserve pending, retry and error feedback, and link to the privacy notice at `/privacy`.
- Keep the original monogram and the interface-font copyright/year vertically aligned on one row in the footer. Give the four information links an even two-column layout on phones and keep them on one row when space permits. Preserve access to the background-motion switch.
