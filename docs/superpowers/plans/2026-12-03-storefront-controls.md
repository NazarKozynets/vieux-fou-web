# Storefront controls and composition

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](../../README.md); verify behavior against source. Original dated content follows.

The user's detailed feedback authorizes this implementation directly. Preserve the approved masthead, existing brand assets, scoped Golos Text captions, store behavior and local branches. Leave the trial uncommitted.

- Extract the existing language-choice interaction into shared/ui/Dropdown, with one shared accessible menu, trigger/option hover, selected-radio distinction, reversible transform/opacity opening and closing, reduced-motion treatment, keyboard/typeahead/outside dismissal and viewport-safe top-layer placement. Use it for language, sorting and checkout directory selection; preserve directory debounce/cancellation/pagination.
- Remove the filled catalog surface and horizontal separators. Group the occasional close-up inside the owning product article, without repeating its price/title as a separate object. Keep normal filtered/sorted/wishlist results and exact source-image matching.
- Rework the newsletter with a native accessible custom-styled checkbox and compact form, retaining consent, API errors/pending state and accurate availability copy.
- Footer uses Monogram, enlarged copyright/year and the original Wordmark mask. Wrap instead of shrinking the wordmark on phones. Preserve footer page links and motion switch.
- Update AGENTS.md and component/development guides with actual shared components and motion/hover rules.
- Verify meaningful keyboard, menu-selection, newsletter, product, directory and footer behavior; run client checks, browser geometry/motion/reduced-motion tests, inspect desktop/mobile screenshots, and independently review the final change.
