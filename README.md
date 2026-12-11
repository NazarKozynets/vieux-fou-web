# Vieux Fou client

Active development: `codex/main-site` (shop). 3D fitting is deferred on `feat/prepared-try-on`; see [branch and recovery guide](docs/main-site-branches.md).

Independent React 19 + Vite storefront. Node.js 24 and npm are required. The server is a separate repository; no parent workspace, runtime shared package, or sibling checkout is used to install, test, or build this client.

```sh
npm ci
npm run dev
```

Development: `http://localhost:3001`. Build with `npm run build`; preview the resulting `dist` at `http://localhost:3001` with `npm run preview`. Both dev and preview proxy `/api` to the internal API. Run one at a time because they share port 3001.

Copy `.env.example` to `.env.local` when overriding local settings. `API_PROXY_TARGET` controls the development `/api` proxy (default `http://127.0.0.1:3000`). `VITE_API_BASE_URL` is a public, build-time API base URL (default `/api`); an absolute URL must permit this browser origin through CORS. Do not put credentials or secrets in `VITE_` variables.

```sh
npm run lint
npm run typecheck
npm test
npm run check:architecture
npm run api:check
npm run build
```

`npm run format:check` checks formatting. See [architecture](docs/architecture.md) for dependency boundaries and checkout/persistence behavior, and [API contract updates](docs/api-contract.md) for the offline generation workflow. The current visual preview uses a cold slate/graphite palette, an oil-painted fog landscape and the approved old-man character, with the original Vieux Fou vector marks, Cormorant Garamond Light headings and Manrope controls. The storefront supports Ukrainian (default) and English, with a persisted UK / EN switch throughout the shopping flow. Product copy, search, errors and checkout are localized. See [languages and typography](docs/languages-and-type.md). See [current preview](docs/mist-oil-preview.md), [previous boutique design](docs/fashion-boutique-design.md) and [asset provenance](docs/assets.md).

# Mascot motion

Start with the [documentation task map](docs/README.md). Historical feature decisions are indexed in [decisions](docs/decisions.md).

Development references: [rules](docs/development.md), [ready components](docs/components.md), [module map](docs/modules.md), [security model](SECURITY.md), [quality review](docs/quality-review-2026-11-02.md) and [roadmap](docs/roadmap.md).

The default API activity indicator is the approved old man walking in place. A separate decorative pass runs behind the storefront every 15 seconds. See [current motion rules](docs/agent-guides/motion.md) and the mandatory [frontend rules](AGENTS.md).

The current header has no search or shipping strip. Search is inside catalogue filters; categories reflect actual products. Common copy does not promise specific product types. Gothic SVG icons come from `shared/ui/BrandIcon.tsx`; see [verification](docs/quiet-header-verification.md).

## GitHub applications

- [Storefront](https://github.com/NazarKozynets/vieux-fou-web)
- [Server API and launch roadmap](https://github.com/NazarKozynets/vieux-fou-server)
- [Owner CRM/admin UI](https://github.com/NazarKozynets/vieux-fou-crm) — planned; initial scope documentation only.

The current local shop branch is `codex/main-site`; its published initial version is on remote `main`. Historical branch guides describe earlier local snapshots.
