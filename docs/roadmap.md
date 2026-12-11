# Frontend roadmap

Status: 2026-12-11. Planned work is not implemented behavior.
The authoritative cross-application launch plan is [server roadmap](https://github.com/NazarKozynets/vieux-fou-server/blob/main/docs/roadmap.md). This file records frontend ownership only; do not maintain a second completion checklist here.

| Plan ID | Frontend responsibility                                                             |
| ------- | ----------------------------------------------------------------------------------- |
| L1      | Real product copy, photos, model-specific measurements; stock/preorder presentation |
| L2      | Protected seller UI for catalog, orders, payment/fulfillment status and tracking    |
| L3      | Existing bank/carrier checkout acceptance, unavailable/error/recovery states        |
| L4      | Contacts, delivery/returns/privacy information and customer notifications           |
| L5–L6   | Production configuration and desktop/mobile purchase acceptance                     |
| C1      | First collection banner: **The Four Horseman**, four riders reference               |
| G1      | Feed: “someone just bought this”, based on confirmed purchases                      |
| G2      | Product URLs, metadata/link previews, analytics and email marketing                 |

Keep the approved brand shell and single actor. C1/G1 require their own UI design before implementation. Pagination/windowing follows measured catalog pressure. Reuse the current Dropdown; 3D remains deferred. See [decision history](decisions.md).
