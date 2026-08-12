# 发布管理与座位资料审计 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add secure publisher-controlled record closure/deletion and enforce auditable seat-map rendering rules.

**Architecture:** Store an SHA-256 management-code digest with each record and expose one authenticated PATCH operation through the existing Netlify function. The React app saves only the raw code locally and conditionally renders management controls. Seat plans declare their evidence level; rendering uses only layouts allowed by that level.

**Tech Stack:** React 19, Netlify Functions, Netlify Blobs, Node test runner, Vite.

## Global Constraints

- Never return a management code or digest from public or contact APIs.
- Only active records may reveal contacts or appear in public lists.
- Unknown seat geometry must never be rendered as a spatial layout.
- No new identity, analytics, or credential configurator UI.

---

### Task 1: Secure record management API

**Files:** `lib/records.mjs`, `lib/records.d.mts`, `lib/netlify-api.mjs`, `tests/netlify-api.test.mjs`

- [ ] Write failing tests: created records return a one-time management code but no digest; a valid code can set `completed-swap` or `completed-sale` or delete; invalid code fails; changed records cannot return contacts.
- [ ] Run `node --test tests/netlify-api.test.mjs` and verify RED.
- [ ] Implement SHA-256 code digest, authenticated PATCH action, active-only contact behavior, and non-leaking responses.
- [ ] Run the focused API tests and verify GREEN.
- [ ] Commit `feat: add publisher record management`.

### Task 2: Management-code UI

**Files:** `app/SeatSwapApp.tsx`, `app/globals.css`, `tests/rendered-html.test.mjs`

- [ ] Write failing acceptance checks for one-time code presentation, local code storage, “管理我的信息”, “已换”, “已出”, and “删除”.
- [ ] Run `node --test tests/rendered-html.test.mjs` and verify RED.
- [ ] Implement local code persistence, one-time code notice, management dialog, recovery-code entry, and immediate list removal after PATCH.
- [ ] Run the focused test and verify GREEN.
- [ ] Commit `feat: add publisher management controls`.

### Task 3: Evidence-level seat rendering

**Files:** `lib/seat-zones.mjs`, `lib/seat-zones.d.mts`, `app/SeatZonePicker.tsx`, `app/globals.css`, `tests/seat-zones.test.mjs`

- [ ] Write failing tests for evidence levels and fare-only Guangzhou/Nanjing rendering.
- [ ] Run `node --test tests/seat-zones.test.mjs` and verify RED.
- [ ] Add explicit evidence/render mode fields. Render spatial sectors only for Qingdao with stage top, floor below it, north furthest, and east/west rows aligned. Render TMEA tier-only and Guangzhou/Nanjing fare-only.
- [ ] Run focused seat tests and verify GREEN.
- [ ] Commit `fix: gate seat maps by evidence level`.

### Task 4: Verify and deploy

- [ ] Run `pnpm test`.
- [ ] At 320px, create and close a record, confirm it disappears and contact access is blocked; verify Qingdao top-stage layout and fare-only Guangzhou/Nanjing views.
- [ ] Deploy with `pnpm --package=netlify-cli dlx netlify deploy --prod --build`.
- [ ] Commit the design and plan documents, merge to `main`, push, and verify production HTTP status.
