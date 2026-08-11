# TF Family August–September Catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade 换换 from one Qingdao event to a verified 2026 August–September TF family event catalog with event/session tabs and seat-area guidance.

**Architecture:** Add a typed event catalog in the existing client component and derive all navigation, filtering, venue copy, and publishing choices from it. Preserve the current API and database schema by serializing catalog labels into the existing `artist` and `session` fields.

**Tech Stack:** React, TypeScript, CSS, vinext, Node test runner, Sites/D1

## Global Constraints

- Only publish verifiable announced events; September rumors are excluded.
- Existing D1 schema and privacy behavior remain unchanged.
- Event-specific seat maps are shown only when a reliable published layout exists.
- Optional form fields remain collapsed.

---

### Task 1: Catalog acceptance test

**Files:**
- Modify: `tests/rendered-html.test.mjs`

- [ ] Add assertions for the six event names, August/September and TF五代 tabs, TMEA A–F regions, quick area labels, and no-rumor copy.
- [ ] Run `pnpm test` and verify the source-shell test fails because the catalog is missing.

### Task 2: Event catalog and interactions

**Files:**
- Modify: `app/SeatSwapApp.tsx`
- Modify: `app/globals.css`
- Modify: `lib/records.mjs`

- [ ] Define `EventInfo` and `SessionInfo` catalog values for 14 verified August sessions.
- [ ] Replace the single event heading with family and event tabs derived from the catalog.
- [ ] Make the venue/story region react to the selected event and render the TMEA A–F seat plan when available.
- [ ] Derive record filtering and publish payload labels from the selected event and session.
- [ ] Add quick area chips for 内场、看台、包厢、其他 while retaining detailed required inputs.
- [ ] Update demo records to use catalog values.
- [ ] Run `pnpm test` and verify all tests pass.

### Task 3: Release

**Files:**
- No source changes after successful validation.

- [ ] Run `git diff --check`, the full test suite, and inspect the exact change set.
- [ ] Commit and push the validated source to GitHub and the configured Sites source.
- [ ] Save and deploy one production version, then verify the public page, API, and static assets return HTTP 200.
