# Client development rules

Read [AGENTS.md](../AGENTS.md), then select only the relevant documents from the [task map](README.md). Read the owning source/README before changing behavior. Node 24 and the repository lockfile are authoritative.

## Build on existing capabilities

Imports point downward: `app → pages → widgets → features → entities → shared`. Compose sibling features at page/widget level; do not import a sibling feature's internals. Keep pure product rules separate from page orchestration. The TypeScript-based architecture check examines static/dynamic imports and re-exports.

Use `api<T>` from `shared/api/http.ts` for API calls. Any published-manifest integration must reuse that transport's request lifecycle rather than create a second activity counter. Keep timeout and cancellation in the transport; keep form locks/errors in the owning feature. Treat JSON as untrusted at consequential boundaries: a receipt must confirm the actual selection before clearing the bag.

Consult the [component catalog](components.md) before creating a primitive. Prefer an existing component when its semantics match. Use the existing shared `Dropdown` for single-choice menus (locale, sorting and checkout directories); search and pagination stay with the owning feature. There is no shared generic button/text-field toolkit. New abstractions need actual consumers.

Keep Ukrainian and English strings/accessibility labels in the existing dictionary. Language changes preserve forms, cart, filters and selections. Do not refetch the catalog for locale changes, import server source, hardcode shipping terms or change storage formats silently.

Preserve the approved brand shell and motion behavior. Optimize measured work before adding memoization or a new state/data-fetching library. Independent reads already start together. 3D fitting is deferred on `feat/prepared-try-on`; this branch has no fitting page, publication requests or 3D delivery assets. See [branch recovery](main-site-branches.md).

## Verification

```sh
npm run lint
npm run format:check
npm run typecheck
npm run check:architecture
npm test
npm run api:check
npm run build
```

Use `npm exec prettier -- --write <agent-owned files>` for formatting. Do not reformat another developer's unfinished integration wholesale. Generated API declarations/contracts and original generated audit evidence have narrow formatter exclusions.

`npm exec vitest bench -- --run` measures the real filter at 4/100/1000 products and writes mean latency/throughput to ignored `.cache/quality-review`. Use the installed Vitest 5 benchmark fixture API. Benchmarks are separate from behavioral assertions; machine timing is not a stable CI test.

`node scripts/browser-quality.mjs <local-playwright-core-index.mjs> <output-directory>` uses a fresh headless Chrome profile, an ephemeral production preview and isolated API fixtures. It checks desktop/mobile geometry, filter round trips and repeated dialog cleanup at 4/100/1000 products. Supply a QA runtime separately; it is not a storefront dependency. Product images are shared fixtures and timings include automation, so these results are not field Core Web Vitals or a full large-image-network simulation.

Run the pinned React Doctor version with full JSON output, inspect coverage, triage findings against code, and rescan after changes. Do not suppress native-dialog or intentional animation diagnostics just to increase a score. Keep raw reports outside tracked source.

For API changes follow [contract updates](api-contract.md). Documentation and module/component examples must describe current code; do not invent an unavailable design-system API.
