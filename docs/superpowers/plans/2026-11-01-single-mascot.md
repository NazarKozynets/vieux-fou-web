# Single Vieux Fou actor implementation plan

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](../../README.md); verify behavior against source. Original dated content follows.

> **For agentic workers:** Use superpowers:executing-plans to implement task by task.

**Goal:** One persistent old man animates from idle, notices viewer, walks left, touches screen edge, turns back; every fourth cycle performs approved C sweater gag.
**Architecture:** BrandMotion owns a deterministic elapsed-time scene, one decorative actor, and existing persisted stop/visibility policy. CSS translates the actor; pose atlas and existing walk sprite supply artwork. RequestLoader is unchanged.
**Tech Stack:** React, TypeScript, CSS, local transparent sprite atlas, Vitest.
**Spec:** User approved C + palm on screen edge on 2026-11-01.

## Constraints

- Starts every 15000ms, no preview button. All actions fit in 11200ms.
- Only one decorative actor, matching idle/walk size and baseline. Never overlay actionable content.
- Hidden tabs cancel active action, returning waits a fresh interval; footer pause persists, restores idle.
- Explicit user reduced-motion override applies only to decorative actor. Loader remains independent.
- Preserve original source art, document generated assets and timing.

## Review focus

- Wide/narrow viewport: actor reaches actual left edge without scrollbars.
- Stop/unmount/hidden tab: no leaked timers or stale pose.
- Gag frequency: fourth cycle only, next cycle is ordinary.
- Asset loading: idle remains until atlas is ready, no empty actor.
- Single actor: original intro portrait removed, no separate passing clone.

### Task 1: Scene and single actor

- [x] Add deterministic scene tests for boundaries, look/left/touch/turn/right/idle and fourth-cycle gag.
- [x] Implement scene timeline and BrandMotion elapsed clock using one timer, persisted pause and visibility cleanup.
- [x] Remove intro portrait. Keep one rendered actor including idle.
- [x] Replace decorative pass CSS with responsive anchored route and atlas/walk rendering.

### Task 2: Artwork and verification

- [x] Generate transparent 4x4 pose atlas from approved character/sweater; inspect alpha, size and geometry, save project asset with provenance.
- [x] Run tests, lint, typecheck, build, architecture and React Doctor.
- [x] Observe real automatic cycle on desktop and phone, capture screenshots. Update rules and motion documentation.

No commits: workspace contains pre-existing changes from other tasks.
