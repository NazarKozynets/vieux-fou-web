# Client refactor report

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

Historical report for the repository split. The storefront was subsequently changed to a plain catalog at the user's request; current design details are in [marketplace-redesign.md](marketplace-redesign.md).

## Scope

Independent `client` npm package and lockfile, TypeScript/Vite/Vitest/ESLint/Prettier configuration and Node 24 engine pin. Development binds `127.0.0.1:5173`; preview binds `127.0.0.1:4173`. No Git initialization, commit, remote, deploy or sibling server changes were performed by the client task. Infrastructure files belong to the separate infrastructure task.

The former components/lib layout is replaced by app, storefront page, brand/cart widgets, catalog/cart/checkout/favorites/search/newsletter features, product entity UI/model and shared API/config/UI/helpers. The original global CSS and public assets were retained. Cart rendering, checkout fields, checkout request/retry state and public receipt UI have distinct ownership. The executable TypeScript import checker rejects upwards/sibling-slice imports and cross-repository dependencies.

## Behavioral evidence

Before production behavior changes, observed failing checks for API base selection, config load failure persistence and checkout without loaded config; the architecture check also failed on the original shared imports/layout. Added failing examples for unusable configuration and malformed HTTP success before adding their guards. The complete suite is now 16 passing tests, retaining all 10 existing client cases and adding 6 meaningful cases. It includes original image gallery selection, cart persistence and quantity policies, pending checkout lock, timeout/cancellation, API base selection, config-controlled totals, load failure data preservation, ambiguous retry UUID reuse and receipt validation.

Successful local commands so far: `npm test`, `npm run lint`, `npm run typecheck`, `npm run check:architecture`, `npm run build`. The bundle builds successfully with Vite 8.3.5. The reviewed server contract is vendored in `contracts/openapi.json`; `src/shared/api/types.ts` now exports aliases from the generated schema. `npm run api:generate` completed during integration, and `npm run api:check` confirms the generated declarations are current. The complete typecheck/test/lint/architecture suite was rerun successfully against those generated types.

## Design and React review

Task classification: implementation/refactor of an established fashion storefront. Product context: a first independent collection, browse/select a size/save a test order; editorial warmth and brand recognizability take precedence over new component styling. The visual direction and tokens are the established parchment/oxblood/Garamond system. Layout stays asymmetric campaign → collection → atelier correspondence. No new visual system or redesign was introduced.

Anti-slop review: palette 0, layout 0, component defaults 0, typography 0, decorative noise 0: **AI Slop Score 0/10**. Product fit 2, coherent tokens 2, layout character 2, type identity 2, signature garment/monogram moments 2: **Distinctiveness 10/10** for preservation of the existing authored design. These scores are a source/design-preservation review, not a claim of a new independent browser screenshot review.

React Doctor full scan ran because this checkout has no Git HEAD. Initial score: 87/100 with cart complexity and a dialog event warning. Cart composition was further split into independently meaningful summary/progress/receipt/header UI. The native `<dialog>` warning is a false positive: Escape is supported through `onCancel`, an accessible close button remains present, the dialog has an accessible name, and the pointer handler only dismisses backdrop clicks. No doctor rule was globally disabled. Final scan and independent clean-install evidence will be appended below.

`npm audit --omit=dev` reports zero vulnerabilities. Full audit reports 14 moderate findings propagated from development-tool `minimatch <11.0.1` dependencies; no high/critical issues and no runtime dependency finding. Existing compatible tooling was retained instead of force-downgrading or overriding incompatible dependency APIs.

## Final client-task verification

`npm ci` succeeded from the `client` directory with its own lockfile. React Doctor's final full scan improved to **90/100**, with only the reviewed native-dialog false positive; cart complexity is resolved. The scan covered 45 files and made no configuration suppressions. The strict ESLint command passes with zero warnings. The final contract snapshot and generated aliases are integrated and checked. Integration owns the live browser/API check and the final standalone install after archiving the old parent workspace dependencies.
