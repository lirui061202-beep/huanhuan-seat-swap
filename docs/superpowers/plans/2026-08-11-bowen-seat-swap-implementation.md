# Bowen Seat Swap Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and publish a polished, mobile-first concert seat-swap site whose Feishu credentials exist only in server runtime variables.

**Architecture:** A vinext/React page renders the product UI and calls same-origin route handlers. A focused Feishu adapter validates records, masks contacts in list responses, and reads credentials only from the worker runtime. The site falls back to clearly marked demo data until the four runtime values are configured.

**Tech Stack:** React 19, vinext, TypeScript, CSS, Node test runner, OpenAI Sites, GitHub CLI.

## Global Constraints

- Do not place owner identity, analytics, tracking pixels, official logos, artist portraits, or Feishu values in public UI or client bundles.
- Use a mobile-first 360–480px layout with no horizontal overflow.
- Preserve swap, sell, buy, filtering, publishing, matching, and masked-contact flows.
- Runtime keys are exactly `FEISHU_APP_ID`, `FEISHU_APP_SECRET`, `FEISHU_APP_TOKEN`, and `FEISHU_TABLE_ID`.

---

### Task 1: Secure record boundary

**Files:**
- Create: `lib/records.ts`
- Create: `app/api/records/route.ts`
- Create: `app/api/contact/route.ts`
- Test: `tests/records.test.mjs`

**Interfaces:**
- Produces: `validateRecord(input)`, `maskContact(value)`, `listRecords(env)`, `createRecord(env, input)`, and `getContact(env, recordId)`.
- Route contract: `GET /api/records`, `POST /api/records`, and `GET /api/contact?id=<record_id>`.

- [ ] **Step 1: Write failing validation and masking tests**

```js
test("list records never expose full contact", () => {
  assert.deepEqual(toPublicRecord({ fields: { 联系方式: "wx:bowen123" } }).contact, undefined);
});
```

- [ ] **Step 2: Run `node --test tests/records.test.mjs` and verify the module-missing failure**
- [ ] **Step 3: Implement enum checks, length limits, Feishu token exchange, field mapping, masked list output, and single-record contact lookup**
- [ ] **Step 4: Re-run the test and verify all assertions pass**
- [ ] **Step 5: Commit as `feat: add secure Feishu record boundary`**

### Task 2: Fan-focused product UI

**Files:**
- Create: `app/page.tsx`
- Create: `app/globals.css`
- Create: `app/layout.tsx`
- Create: `app/SeatSwapApp.tsx`
- Create: `tests/rendered-html.test.mjs`

**Interfaces:**
- Consumes: the same-origin record and contact routes from Task 1.
- Produces: accessible artist/session filters, record cards, type filters, publish sheet, status feedback, and demo fallback.

- [ ] **Step 1: Write a failing rendered-output test for product title, filters, privacy copy, and absence of configuration/secret labels**
- [ ] **Step 2: Run `npm test` and verify it fails because the page is absent**
- [ ] **Step 3: Implement the ticket-stub, pearl-pink, graphite stage design with CSS icons and responsive layout**
- [ ] **Step 4: Implement filtering, publish form, loading/error/demo states, and on-demand contact copy**
- [ ] **Step 5: Run `npm test` and `npm run build`; fix failures and commit as `feat: redesign the Bowen fan exchange`**

### Task 3: Privacy guardrails and publication

**Files:**
- Create: `.env.example`
- Create: `.gitignore`
- Create: `.openai/hosting.json`
- Create: `README.md`
- Create: `tests/privacy.test.mjs`

**Interfaces:**
- Consumes: the validated production build from Tasks 1–2.
- Produces: a public GitHub repository and public Sites URL.

- [ ] **Step 1: Write a failing repository scan test that rejects credential values, client-side Feishu configuration, analytics, and owner contact details**
- [ ] **Step 2: Run the privacy test and verify the expected failure before guardrail files exist**
- [ ] **Step 3: Add ignored environment files, placeholder-only setup documentation, hosting metadata, and privacy-safe metadata**
- [ ] **Step 4: Run the full tests, build, and repository scan; verify zero failures**
- [ ] **Step 5: Commit, create the public `bowen-seat-swap` GitHub repository, push `main`, publish the exact commit with Sites, and verify the URL responds**
