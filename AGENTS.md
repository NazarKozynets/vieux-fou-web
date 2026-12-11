# Frontend agent entry

Scope: `codex/main-site`, the shop without 3D fitting. Preserve existing uncommitted work. Fitting belongs to `feat/prepared-try-on`; do not traverse the sibling preparation service for shop tasks.

## Always preserve

- Dependency direction: app → pages → widgets → features → entities → shared. Compose sibling features through their owner.
- Use `src/shared/api/http.ts` for every server request. Preserve shared request activity, cancellation and error cleanup.
- Ukrainian (default) and English only; visible copy and accessible labels use `shared/i18n/messages.ts`. Language changes preserve entered fields, selections and storage.
- Server prices, shipping policy and validated receipts are authoritative. Preserve checkout idempotency/recovery; never infer payment from a browser return.
- Reuse existing controls and original brand art. Keep keyboard access, visible focus, reduced motion and the approved single actor.
- Never use working shop data for tests, expose secrets, deploy, push or clean up unrelated artifacts automatically.

## Commit cadence

- Create small, focused commits throughout authorized work: commit each completed, verified logical change before starting the next independent task. Do not accumulate a whole feature batch or thousands of edits into one final commit.
- For a large task, commit after each working, independently reviewable milestone. Keep implementation, its tests and directly related documentation together; do not commit broken intermediate states merely to increase frequency.
- Before each commit, inspect status and the staged diff, and run checks appropriate to that change. Documentation-only changes need formatting, link review and `git diff --check`; they do not require unrelated runtime suites.
- Stage only files belonging to that change. Preserve other uncommitted work and exclude secrets, runtime data and generated artifacts. Use a message describing the concrete result.
- Use the configured owner's author/committer identity (Nazar Kozynets / NazarKozynets), without an agent co-author. Local commits are expected by default for implementation tasks; an explicit no-commit or read-only request takes precedence. Push and merge still require user authorization.

## Read by task

Start with the matching row in [documentation map](docs/README.md), then the owning source/README. Do not read the entire docs tree.

| Task                                                  | Required detail                                                                       |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Header, catalog, controls, footer, locale, typography | [Storefront rules](docs/agent-guides/storefront.md), [components](docs/components.md) |
| Actor, loader, scene timing or sprites                | [Motion rules](docs/agent-guides/motion.md), `src/widgets/brand-motion/scene.ts`      |
| Checkout, receipt, bank return or recovery            | [Checkout](src/features/checkout/README.md)                                           |
| Boundaries or feature placement                       | [Module map](docs/modules.md), [architecture](docs/architecture.md)                   |
| Commands, tests, API contract                         | [Development](docs/development.md)                                                    |
| Future features                                       | [Roadmap](docs/roadmap.md), [decisions](docs/decisions.md)                            |

Historical designs, plans and QA reports are evidence, not current instructions. Read them only to answer a historical question; [history index](docs/history.md).
