# 换换 Netlify 迁移实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将“换换”完整迁移到 `gleaming-bubblegum-17a31b.netlify.app`，保留公开浏览、匿名发布和按需读取联系方式。

**Architecture:** 前端改为标准 Vite React 静态构建，继续使用现有 `SeatSwapApp` 和视觉资源。同域 Netlify Functions 处理 `/api/records` 与 `/api/contact`，共享业务逻辑通过依赖注入访问 Netlify Blobs，便于无网络的真实行为测试。

**Tech Stack:** React 19、Vite 8、Netlify Functions、`@netlify/blobs`、Node.js test runner、Netlify CLI。

## Global Constraints

- 使用现有 Netlify 母域名，不绑定自定义域名。
- 不把 Netlify 令牌、站点 ID、邮箱或部署者身份写入前端和 Git 仓库。
- 列表最多返回最近 100 条 `active` 记录且绝不返回原始联系方式。
- 联系方式只允许通过 `/api/contact?id=<record-id>` 单条读取。
- 不伪造演示发布；存储失败返回稳定 JSON 错误。
- 保留现有活动信息、场地图、移动端样式和中文 UI。

---

### Task 1: 可测试的 Netlify 记录 API

**Files:**
- Create: `tests/netlify-api.test.mjs`
- Create: `lib/netlify-api.mjs`
- Create: `netlify/functions/records.mjs`
- Create: `netlify/functions/contact.mjs`
- Modify: `package.json`
- Modify: `pnpm-lock.yaml`

**Interfaces:**
- Consumes: `validateRecord`, `toDatabaseRecord`, `toPublicRecord`, `publicCreatedRecord` from `lib/records.mjs`.
- Produces: `createRecordsApi({ openStore, now, randomId })` returning `{ records(request), contact(request) }`.
- Storage contract: `openStore()` returns an object with `list({ prefix })`, `get(key, { type })`, and `setJSON(key, value)`.

- [ ] **Step 1: Write the failing API tests**

Create an in-memory store whose `list()` returns `{ blobs: [{ key }] }`, `get()` returns parsed objects, and `setJSON()` persists them. Assert these literal behaviors:

```js
const api = createRecordsApi({ openStore: () => store, now: () => 1786464000000, randomId: () => "record-1" });
const created = await api.records(new Request("https://example.test/api/records", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify(validSubmission),
}));
assert.equal(created.status, 201);
assert.equal((await created.clone().json()).record.contactMasked, "微信:bo****45");
assert.equal(JSON.stringify(await created.json()).includes("bowen12345"), false);
```

Also assert GET sorting/100-row limit, invalid POST status 400, missing contact status 404, and storage failure status 503.

- [ ] **Step 2: Run the test and verify RED**

Run: `node --test tests/netlify-api.test.mjs`

Expected: FAIL because `../lib/netlify-api.mjs` does not exist.

- [ ] **Step 3: Implement the minimal API module**

Implement `createRecordsApi` with `records/` keys, strong input validation, `cache-control: no-store`, descending `createdAt` sort, 100-row limit, and stable Chinese JSON errors. Use one record per Blob key so concurrent submissions never overwrite a shared list document.

- [ ] **Step 4: Add thin Netlify Functions**

Each function opens the same strong-consistency store and delegates to the shared API:

```js
import { getStore } from "@netlify/blobs";
import { createRecordsApi } from "../../lib/netlify-api.mjs";

const api = createRecordsApi({
  openStore: () => getStore({ name: "seat-records", consistency: "strong" }),
});

export default (request) => api.records(request);
export const config = { path: "/api/records" };
```

`contact.mjs` uses the same construction and delegates to `api.contact(request)` with path `/api/contact`.

- [ ] **Step 5: Install the production dependency and verify GREEN**

Run: `pnpm add @netlify/blobs@10.7.12`

Run: `node --test tests/netlify-api.test.mjs tests/records.test.mjs`

Expected: all API and validation tests pass.

- [ ] **Step 6: Commit the API migration**

```bash
git add package.json pnpm-lock.yaml lib/netlify-api.mjs netlify/functions tests/netlify-api.test.mjs
git commit -m "feat: add Netlify records API"
```

### Task 2: 标准 Vite React 静态构建

**Files:**
- Create: `index.html`
- Create: `src/main.tsx`
- Modify: `vite.config.ts`
- Modify: `package.json`
- Modify: `tests/rendered-html.test.mjs`
- Preserve: `app/SeatSwapApp.tsx`
- Preserve: `app/globals.css`
- Preserve: `public/*`

**Interfaces:**
- Consumes: default `SeatSwapApp` React component and existing CSS/assets.
- Produces: `dist/index.html`, hashed JS/CSS assets, and copied public images.

- [ ] **Step 1: Replace the worker-render test with a failing static-build test**

Assert `dist/index.html` contains the literal title `换换 · 演唱会换座互助`, viewport metadata, description, and `/og.png`. Assert the built JS contains the product name and does not contain `波纹` or deployment identities.

- [ ] **Step 2: Run the build test and verify RED**

Run: `node --test tests/rendered-html.test.mjs`

Expected: FAIL because the existing Cloudflare build output does not satisfy the Netlify static entry contract.

- [ ] **Step 3: Create the static entry points**

`src/main.tsx` mounts `<SeatSwapApp />` into `#root` and imports `../app/globals.css`. `index.html` contains Chinese language, viewport/theme metadata, description/OpenGraph metadata, favicon/OG references, and a module script for `/src/main.tsx`.

- [ ] **Step 4: Simplify the Vite configuration and scripts**

Use `defineConfig({ build: { outDir: "dist", emptyOutDir: true } })`. Change scripts to `vite`, `vite preview`, `vite build`, and `pnpm build && node --test tests/*.test.mjs`. Remove build-time dependence on the Cloudflare worker plugin without deleting the old source until the Netlify deployment is verified.

- [ ] **Step 5: Build and verify GREEN**

Run: `pnpm build`

Run: `node --test tests/rendered-html.test.mjs tests/privacy.test.mjs`

Expected: build succeeds and both tests pass.

- [ ] **Step 6: Commit the static frontend**

```bash
git add index.html src/main.tsx vite.config.ts package.json tests/rendered-html.test.mjs
git commit -m "feat: build Huanhuan for Netlify"
```

### Task 3: Netlify configuration and full local verification

**Files:**
- Create: `netlify.toml`
- Modify: `.gitignore`
- Modify: `README.md`
- Modify: `tests/privacy.test.mjs`

**Interfaces:**
- Consumes: `dist/` and `netlify/functions/`.
- Produces: a Netlify build with publish directory `dist`, functions directory `netlify/functions`, Node bundling, security headers, and no tracked local Netlify state.

- [ ] **Step 1: Add a failing deploy-contract test**

Extend privacy/deploy tests to read the built artifact and enumerate repository files. Assert that public artifacts contain no owner email/username, `.netlify` is ignored, and both function modules can be imported with their expected `/api/*` paths.

- [ ] **Step 2: Run the deploy-contract test and verify RED**

Run: `pnpm build && node --test tests/privacy.test.mjs`

Expected: FAIL because `netlify.toml` and `.netlify` ignore coverage do not yet exist.

- [ ] **Step 3: Add Netlify configuration**

Create `netlify.toml` with build command `pnpm build`, publish directory `dist`, functions directory `netlify/functions`, `node_bundler = "esbuild"`, Node 22, and baseline headers `X-Content-Type-Options`, `Referrer-Policy`, and a restrictive `Permissions-Policy`.

- [ ] **Step 4: Update ignore and operator documentation**

Ignore `.netlify/` and keep `.env*` ignored. Update README to describe the Netlify mother-domain deployment and Blobs-backed API without embedding site/account identifiers.

- [ ] **Step 5: Run all local verification**

Run: `pnpm test`

Run: `git diff --check`

Expected: all tests pass, build succeeds, and diff check prints no errors.

- [ ] **Step 6: Commit deployment configuration**

```bash
git add netlify.toml .gitignore README.md tests/privacy.test.mjs
git commit -m "chore: configure Netlify deployment"
```

### Task 4: 上传并验证母域名

**Files:**
- Local-only: `.netlify/state.json` (ignored)
- No tracked credential files.

**Interfaces:**
- Consumes: authenticated Netlify account and target project `gleaming-bubblegum-17a31b`.
- Produces: production deployment at `https://gleaming-bubblegum-17a31b.netlify.app`.

- [ ] **Step 1: Authenticate and link the existing project**

Run `pnpm dlx netlify-cli login` and complete the one-time browser authorization. Then run `pnpm dlx netlify-cli link --name gleaming-bubblegum-17a31b`. Confirm `.netlify/state.json` remains ignored.

- [ ] **Step 2: Create the production deploy**

Run: `pnpm dlx netlify-cli deploy --build --prod`

Expected: CLI reports a successful production deploy for the existing project, not a newly created project.

- [ ] **Step 3: Verify public frontend and APIs**

Use anonymous HTTP requests with desktop, Android, and WeChat user agents. Assert homepage status 200, title text present, `GET /api/records` returns JSON, a valid `POST /api/records` returns 201, the list response omits the raw contact, and `GET /api/contact?id=<created-id>` returns that contact.

- [ ] **Step 4: Verify privacy and publish the source state**

Run: `pnpm test`

Run: `git status --short`

Push the verified commits to the existing GitHub `main` branch only after confirming no credential or `.netlify` state is staged.
