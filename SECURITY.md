# Client security boundaries

Everything in the browser bundle and `VITE_` configuration is public. Never put credentials, private customer data or database connection strings there. The API independently validates inputs and owns prices, shipping and persistence; client validation is not authorization.

Use the shared HTTP lifecycle, preserve timeout/cancellation and release activity on every failure. Treat response JSON as untrusted. A valid HTTP status without a matching saved receipt must not clear a customer's bag. Keep unknown server messages behind the existing generic localized error mapping.

React renders text through normal escaping; do not add raw HTML or execute manifest/product content. Browser storage currently holds only versioned cart/favorite/preferences, not customer contact fields. Test blocked/malformed storage and ambiguous submission outcomes.

The sibling local preparation service is excluded from this review. See [development](docs/development.md), [API contracts](docs/api-contract.md) and the [quality review](docs/quality-review-2026-11-02.md). Keep private security findings and raw scan artifacts out of public issues and Git.
