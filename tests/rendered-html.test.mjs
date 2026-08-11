import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("ships the fan exchange product shell without a credential configurator", async () => {
  const [page, app, css, layout] = await Promise.all([
    readFile(new URL("app/page.tsx", root), "utf8"),
    readFile(new URL("app/SeatSwapApp.tsx", root), "utf8"),
    readFile(new URL("app/globals.css", root), "utf8"),
    readFile(new URL("app/layout.tsx", root), "utf8"),
  ]);
  const source = `${page}\n${app}\n${css}\n${layout}`;

  assert.match(source, /换换/);
  assert.match(source, /换座|出票|收票/);
  assert.match(source, /全部场次/);
  assert.match(source, /第肆象限/);
  assert.match(source, /加冠礼/);
  assert.match(source, /宇宙超级无敌大大狂欢/);
  assert.match(source, /当·潮汐漫溢/);
  assert.match(source, /第七届 TMEA/);
  assert.match(source, /上海体育场/);
  assert.match(source, /贺龙体育场/);
  assert.match(source, /宝能广州国际体育演艺中心/);
  assert.match(source, /澳门银河综艺馆/);
  assert.match(source, /南京奥体中心体育场/);
  assert.match(source, /9月暂无官宣/);
  assert.match(source, /A礼包/);
  assert.match(source, /F礼包/);
  assert.match(source, /内场/);
  assert.match(source, /包厢/);
  assert.match(source, /TF五代/);
  assert.match(source, /18:30/);
  assert.match(source, /青岛市民健身中心体育场/);
  assert.match(source, /补充信息/);
  assert.match(source, /hero-concert\.png/);
  assert.match(source, /隐私|脱敏/);
  assert.match(source, /demo|演示/);
  assert.match(source, /@media \(max-width: 420px\)/);
  assert.doesNotMatch(source, /App Secret|应用密钥|cfg_app|BUILTIN_FEISHU/);
  assert.doesNotMatch(source, /选择艺人或团体/);
  assert.doesNotMatch(source, /google-analytics|gtag\(|segment\.com|mixpanel/);
});

test("production build server-renders the product title", async () => {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);
  const response = await worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
  const html = await response.text();
  assert.equal(response.status, 200);
  assert.match(html, /<title>换换 · 演唱会换座互助<\/title>/i);
  assert.match(html, /换换/);
  assert.doesNotMatch(html, /波纹/);
  assert.doesNotMatch(html, /codex-preview/);
});
