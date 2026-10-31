# Updating the HTTP contract

The separate server repository owns its OpenAPI document. This client vendors a reviewed snapshot at `contracts/openapi.json`. Generated declarations live at `src/shared/api/generated/schema.d.ts`; `src/shared/api/types.ts` provides stable feature-facing aliases. There are no server imports or runtime shared packages.

1. Export and review the server's OpenAPI document as part of the API change.
2. Copy that explicit document into this repository's `contracts/openapi.json`.
3. Run `npm run api:generate` from the client repository.
4. Review the snapshot, generated declaration and any feature changes together.
5. Run `npm run api:check`, lint, typecheck, tests and build; commit the reviewed snapshot and declarations with the client changes.

Generation and checking read only the checked-in snapshot and installed `openapi-typescript`. They do not fetch the API or require a server checkout. External `$ref` links are rejected, keeping generation reproducible and offline. `api:check` computes declarations in memory and fails if the tracked output is stale; it does not rewrite files.

Preserved API: `GET /api/products`, `GET /api/products/:slug`, `POST /api/orders`, `POST /api/newsletter`, `GET /api/health`. Shipping/currency policy is read from `GET /api/store-config`. Catalog and configuration are fetched concurrently; a failure cannot prune stored selections. Changing `VITE_API_BASE_URL` changes the base used by catalog/configuration, orders and newsletter together.

Pinned OpenAPI schema names include `ProductResponseDto`, `CreateOrderRequestDto`, `CustomerRequestDto`, `CartItemRequestDto`, `OrderLineResponseDto`, `OrderReceiptResponseDto`, `NewsletterRequestDto`, `NewsletterResponseDto`, `StoreConfigResponseDto`, `HealthResponseDto` and `HttpErrorResponseDto`.
