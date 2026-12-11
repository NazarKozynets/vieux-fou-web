# Frontend documentation map

Current application: `codex/main-site`. Read [agent entry](../AGENTS.md), select one task below, inspect its owner/source, then read deeper only as needed. Do not bulk-load history, design assets or all module manuals.

| Task                             | Start here                                                                                                                                                         |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Storefront/header/catalog/footer | [Storefront rules](agent-guides/storefront.md), [components](components.md), [catalog owner](../src/features/catalog/README.md)                                    |
| Checkout/payment recovery        | [Checkout owner](../src/features/checkout/README.md), [server activation](https://github.com/NazarKozynets/vieux-fou-server/blob/main/docs/checkout-activation.md) |
| Actor or request loader          | [Motion rules](agent-guides/motion.md), `src/widgets/brand-motion/scene.ts`                                                                                        |
| Locale/type                      | [Storefront rules](agent-guides/storefront.md), [language detail](languages-and-type.md)                                                                           |
| Local order history              | [History behavior](wishlist-order-history.md), `src/entities/order/model/order-history.ts`                                                                         |
| Boundaries                       | [Module map](modules.md), [architecture](architecture.md)                                                                                                          |
| Commands and checks              | [Development](development.md)                                                                                                                                      |
| Hosting/configuration            | [Infrastructure](infrastructure.md), [security](../SECURITY.md)                                                                                                    |
| Next features/status             | [Roadmap](roadmap.md), [decisions](decisions.md)                                                                                                                   |
| Branch recovery                  | [Branch guide](main-site-branches.md)                                                                                                                              |
| Why an older choice existed      | [History index](history.md)                                                                                                                                        |

## Documentation ownership

AGENTS contains universal invariants and routing only. Module READMEs own capabilities, contracts, invariants and verification. Task guides own detailed UI/provider rules. README owns startup; development owns the full check list; the server roadmap owns launch status. Source and generated contracts must confirm behavioral claims.

When behavior changes, update its current owner document and decision entry together. Historical plans/reports retain dates and evidence; never treat their commands, test counts, storage choices or design approvals as present truth. Planned features do not become implemented by being listed in a roadmap.
