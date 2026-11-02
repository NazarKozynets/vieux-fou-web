# Shared client capabilities

`api` owns the configured API base, request timeout/cancellation, activity count, safe error mapping and vendored contract types. Any published static JSON integration must reuse that lifecycle. Keep consequential runtime validation at the feature boundary that understands the response.

`ui` contains the native dialog shell, decorative brand glyphs and shared request indicator. `i18n` owns the two storefront locales, dictionary and specialized language control. `lib/storage` tolerates blocked browser storage; `lib/money` uses locale-aware UAH formatting.

Shared code must not import entities/features/widgets/pages. Do not make it a dumping ground for product rules or add a second HTTP client/counter. See [component catalog](../../docs/components.md) for concrete reuse paths and limitations.
