# 换换交互选区 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 压缩首页版头，并为每个可发布演出增加可点击高亮、与下拉菜单双向同步的座位分区选择。

**Architecture:** 分区目录和纯选择逻辑放在独立的 `lib/seat-zones.mjs`，React 组件只负责状态、渲染和提交字符串。场馆分区以静态、可审计数据驱动同一个座位图组件；现有 Netlify API 和存储结构保持不变。

**Tech Stack:** React 19、TypeScript、Vite、CSS、Node test runner、Netlify Functions

## Global Constraints

- 大麦演出专属图或主办方票务图优先，粉丝图必须标记为参考。
- 广州和南京没有可靠区号时仅使用已核验票档，不猜测区号。
- 现有 API 继续只接收 `fromArea` 和 `toArea` 字符串。
- 所有新增交互必须支持键盘、手机宽度和原生下拉菜单。
- 不引入新的运行时依赖。

---

### Task 1: 分区目录与选择逻辑

**Files:**
- Create: `lib/seat-zones.mjs`
- Create: `lib/seat-zones.d.mts`
- Create: `tests/seat-zones.test.mjs`

**Interfaces:**
- Produces: `seatPlans`, `getSeatPlan(eventId)`, `isSeatZone(eventId, value)`
- `getSeatPlan` returns `{ sourceKind, sourceLabel, sourceUrl, layout, zones }` or `null`.
- Each zone is `{ value, label, group, position }`.

- [ ] **Step 1: Write failing tests**

Test that all four publishable events have plans, Qingdao exposes exact labels, TMEA maps A–F礼包, Guangzhou and Nanjing are marked `fare-fallback`, and invalid values are rejected.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `node --test tests/seat-zones.test.mjs`
Expected: FAIL because `lib/seat-zones.mjs` does not exist.

- [ ] **Step 3: Implement the static catalog and pure helpers**

Create audited data for `quadrant-qingdao`, `karry-guangzhou`, `tmea-macao`, and `roy-nanjing`. Include `其他区域` in every plan.

- [ ] **Step 4: Run focused tests and verify GREEN**

Run: `node --test tests/seat-zones.test.mjs`
Expected: all seat-zone tests pass.

- [ ] **Step 5: Commit**

```bash
git add lib/seat-zones.mjs lib/seat-zones.d.mts tests/seat-zones.test.mjs
git commit -m "feat: add audited seat zone catalog"
```

### Task 2: 可点击座位图组件

**Files:**
- Create: `app/SeatZonePicker.tsx`
- Modify: `app/globals.css`
- Modify: `tests/rendered-html.test.mjs`

**Interfaces:**
- Consumes: `getSeatPlan(eventId)` from Task 1.
- Produces: `SeatZonePicker({ eventId, mode, fromArea, toArea, activeTarget, onTargetChange, onAreaChange })`.

- [ ] **Step 1: Write failing shell assertions**

Assert that the product source contains “点击区域选择”, two native selects, a visible source label, and no legacy four-button quick picker.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `pnpm build && node --test tests/rendered-html.test.mjs`
Expected: FAIL because the picker component is missing.

- [ ] **Step 3: Implement the data-driven picker**

Render a stage marker, grouped zone buttons, current/target selector, native selects, and conditional custom input. A map click updates the active target; completing the current zone in swap mode advances to target zone.

- [ ] **Step 4: Add responsive styling**

Keep zone labels at readable sizes, show selected zones with rose fill and a check state, preserve focus outlines, and prevent horizontal overflow at 320px.

- [ ] **Step 5: Run focused tests and verify GREEN**

Run: `pnpm exec tsc --noEmit && pnpm build && node --test tests/rendered-html.test.mjs`
Expected: typecheck, build, and rendered-shell tests pass.

- [ ] **Step 6: Commit**

```bash
git add app/SeatZonePicker.tsx app/globals.css tests/rendered-html.test.mjs
git commit -m "feat: add interactive seat map picker"
```

### Task 3: 发布流程与紧凑版头

**Files:**
- Modify: `app/SeatSwapApp.tsx`
- Modify: `app/globals.css`
- Modify: `tests/rendered-html.test.mjs`

**Interfaces:**
- Consumes: `SeatZonePicker` from Task 2.
- Keeps: existing POST payload with `fromArea`, `toArea`, `artist`, and `session`.

- [ ] **Step 1: Add failing assertions**

Assert that legacy hero headline, explanatory paragraph, and `hero-meta` are absent; assert compact copy and a native publish-session select exist.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `pnpm build && node --test tests/rendered-html.test.mjs`
Expected: FAIL on legacy hero or missing compact controls.

- [ ] **Step 3: Replace the masthead and form controls**

Reduce the header to brand, season pill, and “选场次，点区域，发布换座”. Replace radio session cards and free area inputs with the session select plus `SeatZonePicker`. Clear invalid zones on event changes.

- [ ] **Step 4: Run focused tests and verify GREEN**

Run: `pnpm exec tsc --noEmit && pnpm build && node --test tests/rendered-html.test.mjs`
Expected: all focused checks pass.

- [ ] **Step 5: Commit**

```bash
git add app/SeatSwapApp.tsx app/globals.css tests/rendered-html.test.mjs
git commit -m "feat: streamline publishing flow"
```

### Task 4: 完整验证与发布

**Files:**
- Modify only if verification exposes a defect.

- [ ] **Step 1: Run full automated verification**

Run: `pnpm exec tsc --noEmit && pnpm test && git diff --check`
Expected: zero failures and clean diff check.

- [ ] **Step 2: Run local mobile QA**

Open the built app at 390px and 320px. Verify the catalog appears near the top, every open event has a seat picker, clicks highlight one zone, selects synchronize, and the sheet stays within the viewport.

- [ ] **Step 3: Deploy to the linked Netlify production site**

Run the linked Netlify production deploy from the verified commit and wait for success.

- [ ] **Step 4: Verify production**

Check the public URL, `/api/records`, mobile rendering, and one non-destructive interaction path without creating a permanent test record.

- [ ] **Step 5: Merge and push**

Merge the feature branch into `main`, rerun the full suite, push `main`, and remove only the task-owned worktree and branch.
