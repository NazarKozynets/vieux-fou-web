# Vieux Fou — French fashion boutique

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

Implemented from the user's approved plan on 2026-11-01. The goal is a coherent clothing storefront whose typography and restrained presentation follow the original brand artwork.

## Visual system

- Paper `#f3efe6`, ink `#26221f`, oxblood `#54252f`, secondary text `#6f655c`, lines `#cfc7bb`. Text contrast on paper: 13.75:1, 10.88:1 and 4.96:1 respectively; errors `#9a271b` are 6.83:1.
- EB Garamond 400/500 for editorial headings and product names; Manrope 400/500/600 for controls, prices and forms. Both are locally served through pinned Fontsource packages, with Unicode-range selection and `font-display: swap`. The original outlined SVG logo is preserved. The logo's exact source font remains unidentified; EB Garamond is the agreed companion.
- Heading 56px desktop / 36px phone; product names 24/20px; UI 14–16px; secondary labels at least 12px; form inputs 16px. The desktop wordmark is 180px wide, phone wordmark 146px (110px below 360px to preserve accessible controls).
- Straight image/panel edges, 2px control radii, no card shadows. Lucide stroke 1.5px. Color/opacity transitions 160ms, disabled with reduced motion. Spacing follows 4/8/12/16/24/32/48/64px.

## Layout and behavior

The sticky header centers the logo, with desktop navigation on the left and utility actions on the right. Phone layouts place search left and favorites/cart right; category controls stay directly above the collection and brand/delivery information remains in the footer. The delivery link has a 44px touch target; this takes precedence over making the policy strip 28px high.

A compact collection heading leads to text category buttons, result count, filters and sorting. The duplicate catalog heading and category thumbnails are removed. Below 1024px the toolbar wraps into category and utility rows. The container is at most 1440px wide with desktop/tablet/phone padding of 64/32/16px. Cards use four columns from 1200px, two from 360–1199px, one below 360px, with 24px desktop / 12px phone column gaps.

Cards put the complete garment image first in a 3:4 field (`object-fit: contain`), then the product name, color, price and underlined size action. Favorites have a 44px target. Desktop pointer hover retains the rear view; the product dialog provides explicit front/back controls on every device. Skeletons follow the same image and metadata rhythm.

Product dialogs, cart, checkout, information, newsletter and footer share the same tokens. Phone product/cart dialogs occupy the full viewport and keep the close action visible. Native dialog semantics, focus handling, size validation, pending checkout lock, retry behavior, honest demo notices, newsletter consent and server-driven shipping are retained.

Public API, Product/StoreConfig types, storage formats, product data and server implementation are unchanged. Navigation remains callback-based within the existing app/pages/widgets/features/entities/shared dependency boundaries. No new photography or generated imagery was introduced. Baked-in render backgrounds remain a known visual limitation and would require a separate CLO export to unify.

## Verification

See [verification results](fashion-boutique-verification.md) for commands, browser scenarios and screenshot locations. The older `apple-store-design.md` is historical, not the current design specification.
