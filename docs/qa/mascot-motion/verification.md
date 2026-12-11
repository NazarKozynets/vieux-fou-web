# Mascot browser verification — 2026-11-02

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](../../README.md); verify behavior against source. Original dated content follows.

Run `node docs/qa/mascot-motion-check.mjs <local-playwright-index.mjs> <headless-chromium.exe>` against the running client on port3001. The QA script follows the existing measurements-check.mjs runtime pattern and adds no application dependency.

Passed on Chromium at360,390,768,1280,1440 and1920px:

- One actor, no horizontal overflow, original art behind content with pointer-events:none.
- The body-sized click target receives the pointer; catalogue controls remain unobstructed. Footer contains only the automatic-motion toggle.
- Actual mouse click and keyboard Enter start a cycle. Tab/Shift+Tab show a visible focus outline. Programmatic focus following pointer input correctly does not force :focus-visible.
- Real CSS walking/steps pause without changing their transform/time and continue after resumption. Recovery frames run while the separate sweater prop flies; both return to the final idle without changing the stored automatic-motion preference.

Visibility was simulated by overriding document.hidden and dispatching visibilitychange in the isolated QA page; this validates the real DOM/CSS pause behavior, not native browser background-tab throttling. Component tests cover JS elapsed-time retention, manual/automatic deadline races, repeated clicks, cleanup and idle gaps.

Artifacts: results.json, idle-{width}.png, recovery-390.png and phone-cycle.webm. The phone recording includes deliberate pauses used by the test.

Fresh client checks:90/90 Vitest tests,7/7 Python packing checks, lint, typecheck/production build, dependency architecture and API contract passed. Build retains the unrelated large fitting-preview chunk warning.
