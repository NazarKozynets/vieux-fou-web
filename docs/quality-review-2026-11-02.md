# Client quality review — 2026-11-02

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](README.md); verify behavior against source. Original dated content follows.

Cleanup follow-up: at the user's explicit request, temporary snapshots, raw measurements/security artifacts, local QA tools, build outputs, unused `walk-v6-steps.css` and review Docker image tags were deleted. The results below record the checks as performed; raw workspace artifacts are no longer retained. Test scripts and application source remain available for reproduction after rebuilding/reinstalling the required QA runtime.

Scope: this client and its production Nginx configuration. The local preparation service was excluded. Existing and concurrently developed product/publication/preview integration was preserved; it is not cleanup material or part of this review's authored changes.

## Confirmed problems addressed

| Priority | Evidence / consequence                                                                                                                                          | Change and proof                                                                                                                                                                                                     |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1       | The non-root Nginx image exited at startup because unused FastCGI/uWSGI/SCGI modules still created default temp directories under unwritable `/var/cache/nginx` | Give all temporary paths writable container-local `/tmp` locations; retain the non-root user. A real Docker launch reproduced the failure before the fix                                                             |
| P2       | Receipt validation accepted empty/mismatched item arrays and inconsistent line subtotals, so a malformed HTTP success could clear the bag                       | Validate unknown JSON against the submitted merged variants/quantities and authoritative integer amounts/timestamp. Seven malformed-success regressions failed before the fix; valid merged requests remain accepted |
| P2       | Production Nginx did not enable gzip, despite large JavaScript/CSS responses                                                                                    | Enable compression for text, JavaScript, CSS, JSON and SVG; preserve immutable fingerprinted-asset caching and no-store HTML                                                                                         |
| P3       | Every empty-search filter pass translated/normalized every product before cheap eligibility checks                                                              | Run category/favorite/size/price checks first and bypass search text work for empty queries. Preserve malformed-price rejection with regressions                                                                     |
| P3       | Component ownership/reuse paths and development rules were hard to discover; Python bytecode was unignored                                                      | Add a factual component/module catalog and development/feature documentation, ignore bytecode/cache results and add CI formatting checks                                                                             |

The existing brand design, mascot timing, localized copy/storage formats, global transport/request loader and lazy optional 3D page were retained. No generic dropdown, state library or speculative component framework was introduced.

## Verification and measurements

The final behavioral suite has **119 passing tests**. Typecheck, lint, layer boundaries, API type freshness and formatting passed. The server's additive 413/429 responses were transferred through the vendored contract and generated declarations, retaining separate repository release boundaries.

The production build succeeds. Its optional fitting-preview chunk remains above Vite's 500 KiB warning threshold and is lazy-loaded away from the storefront's initial bundle; the warning was not hidden by raising the threshold. The initial JavaScript bundle is roughly 304 KiB before transfer compression, about 95 KiB compressed. Serving gzip is verified in the real container stack rather than inferred from build output.

The real filter benchmark uses 4, 100 and 1000 complete product records. For 1000 products, empty-query mean latency fell from about **2.02 ms to 0.01 ms** on this machine by avoiding work. Localized search still performs the needed text processing and remains around **2 ms**. These are microbenchmarks, not field interaction timings or a guaranteed whole-page speedup.

Production-preview browser checks used a fresh Chrome 156 profile and intercepted product/config API fixtures at desktop 1440px and phone 390px, with 4/100/1000 products. All six cases passed without JavaScript errors or horizontal overflow. Repeated product-dialog opening/closing and Escape worked. At 1000 products, final recorded filter round trips were roughly 46–69 ms; timings include automation and host contention. Reported CLS stayed below 0.009. Shared images, warm caches and local fixtures do not model 1000 distinct large image downloads or real mobile hardware. Forced-GC heap samples in the final lifecycle probe are diagnostic observations, not proof that every browser/GPU path is leak-free.

Raw screenshots, browser metrics and benchmark outputs remain in the parent `.runtime/quality-review` and ignored `.cache/quality-review`. Reproduce them using [development instructions](development.md).

## Diagnostic triage

React Doctor 0.9.22 full scans use schema version 3 and complete coverage of the selected project. Initial and final scans both report **89/100, zero errors and two warnings** with the same project/scope/configuration. Existing warnings were retained without blanket suppression:

- `Modal.tsx`: the native `<dialog>` uses a pointer backdrop handler, an actual close button and native Escape/cancel behavior. Keyboard/focus/dismiss-lock tests establish the intended semantics; adding a button role to the dialog would be incorrect.
- `BrandMotion.tsx`: orchestration complexity is a maintainability observation. Its scene algorithm is already isolated and the accepted single-clock/one-actor behavior has regression coverage. A wholesale rewrite solely to reduce a score would add risk without a demonstrated defect.
- The browser QA's await-loop diagnostic concerns repeatedly opening/closing **the same page and dialog**. These iterations are temporally dependent, not independent I/O; a narrow source annotation records that concurrency would invalidate the lifecycle test. No production performance diagnostic was hidden.

Independent review of the complete authored implementation diff found no actionable introduced regression. Local automated browser scenarios do not replace keyboard/assistive-technology testing on all browsers or a field performance measurement.

## Security and tooling limits

Manual review covered HTTP/error mapping, browser storage, consequential receipt validation, public configuration, escaping, active UI/API ownership and Nginx configuration. Current `npm audit --omit=dev` reports **zero known production vulnerabilities**. Full audit retains moderate development-only `minimatch` advisories (`GHSA-g3hv-75wg-m249`); forced incompatible dependency changes were not applied.

The official Security CLI was installed, input preflight/authentication worked, but Standard scan **`adbb25f6-73c7-4198-b029-b2d918a9582d`** crashed during preflight with native exit **3221225477** and `helper_unknown_error: setup refresh had errors`. A separate initial launch also encountered a private Windows credential-home ACL error. A trusted private state location and the app's native executable were tried without weakening the sandbox; the crash remained. This is a tool failure, not a completed clean scan.

The client attempt reported **65,998 partially measured tokens**, including cache reads; in-flight usage may be missing. Alongside the server's 76,665, the two failed attempts reported **142,663 partial tokens**. Retain the registered failures and private logs; the Windows runtime problem and successful automated source-security completion remain an external blocker.
