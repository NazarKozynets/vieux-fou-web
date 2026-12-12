# Feature decisions — current status and provenance

This is a reading index, not a claim that every historical proposal shipped. Dates are from existing records; entries without a new approval retain their existing scope. [Full history](history.md).

| Decision                                                           | Current status                                                              | Reason / source                                                                        |
| ------------------------------------------------------------------ | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Separate client/server repositories and offline API snapshots      | Retained                                                                    | Independent installation/releases; current architecture and API docs                   |
| PostgreSQL as only server runtime database                         | Retained                                                                    | Current infrastructure; SQLite belongs to legacy import/history                        |
| Preserve request keys and saved purchase snapshots                 | Retained                                                                    | Safe retry after catalog/provider changes; checkout/order owner docs                   |
| Gallery order follows the owner’s cover and additional photos      | Product details open at the cover and deduplicate legacy galleries           | Catalog feature and product detail test                                                |
| Payments and Ukrainian branch selection                            | Implemented; live activation open                                           | Server activation runbook separates fixture tests from merchant acceptance             |
| 3D fitting                                                         | Deferred on feat/prepared-try-on                                            | 2026-12-02 branch separation; main-site-branches.md                                    |
| Seller console, stock, notifications, fulfillment                  | Planned launch work                                                         | 2026-12-11 readiness assessment; server roadmap L1–L6                                  |
| The Four Horseman first-collection banner                          | Idea recorded 2026-12-11; design/implementation pending                     | Owner's attached four-riders reference; roadmap C1                                     |
| Recent-purchase feed                                               | Idea recorded 2026-12-11; rules/implementation pending                      | Owner request “someone just bought this”; roadmap G1                                   |
| Apple Store / boutique / mist-oil designs                          | Older Apple/boutique directions superseded by current slate/mist storefront | mist-oil-preview.md and storefront rules; old reports are snapshots                    |
| One actor and v9 shh transition                                    | Retained                                                                    | scene.ts: release 2080ms, gesture end 2220ms, flight 900ms; older timing is historical |
| Shared Dropdown                                                    | Retained, including locale/sort/city/branch                                 | Repeated consumers now exist; earlier native-select advice is superseded               |
| Catalog object gallery, Golos captions, newsletter/footer controls | Present in current uncommitted working tree                                 | catalog-gallery.md and current source; do not claim these are already merged/released  |

## 2026-12-11 — Separate owner CRM

Owner selected `NazarKozynets/vieux-fou-crm` for the admin interface: order counts, order management and product creation/editing. Server retains persistence, authorization and business rules. CRM implementation remains open under server roadmap L2.
