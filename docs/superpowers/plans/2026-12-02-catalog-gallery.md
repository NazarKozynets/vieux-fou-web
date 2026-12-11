# Catalog Gallery Implementation Plan

> Historical evidence / earlier design. Not the current task entry. Use the [current documentation map](../../README.md); verify behavior against source. Original dated content follows.

> **For agentic workers:** Use superpowers:executing-plans for inline implementation.

**Goal:** Build the approved shared-background object gallery with rare product detail inserts.

**Architecture:** Product-owned asset presentation map and image fallback; catalog-owned editorial composition; one scoped CSS file. Keep the current business state and API contracts.

**Tech Stack:** React 19, TypeScript, CSS Grid, existing Vite, built-in ImageGen cutouts.

**Spec:** 2026-12-02-catalog-gallery-design.md

## Global Constraints

- Preserve current brand shell, one actor, store state, locales and checkout.
- Never substitute a known product’s assets for a different catalog image.
- Keep originals and transparent alpha; do not run CLO or deferred 3D work.
- Keep the trial uncommitted and available on the current running site.

## Review Focus

- Product ordering and filtering remain authoritative.
- Editorial details open only their matching product and disappear for active shopping constraints.
- Cutout failures and unknown images remain usable.
- Black and cream garments, prices, controls and focus remain legible.
- Small phones and pinned desktop masthead have no overlap or horizontal scrolling.

## Tasks

- [x] Prepare and inspect transparent cutouts and preserve provenance.
- [x] Add meaningful regression cases and observe expected failures.
- [x] Implement product presentation, gallery/detail composition and responsive styling.
- [x] Run focused/full client checks, React Doctor, browser purchase/filter/locale checks and visual inspection.
- [x] Independently review the change and leave a running, reviewable trial.
