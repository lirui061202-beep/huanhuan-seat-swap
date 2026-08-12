import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import test from "node:test";

const root = new URL("../", import.meta.url);

test("ships the fan exchange product shell without a credential configurator", async () => {
  const [html, main, app, picker, seatZones, css, recordTypes] = await Promise.all([
    readFile(new URL("index.html", root), "utf8"),
    readFile(new URL("src/main.tsx", root), "utf8"),
    readFile(new URL("app/SeatSwapApp.tsx", root), "utf8"),
    readFile(new URL("app/SeatZonePicker.tsx", root), "utf8"),
    readFile(new URL("lib/seat-zones.mjs", root), "utf8"),
    readFile(new URL("app/globals.css", root), "utf8"),
    readFile(new URL("lib/records.d.mts", root), "utf8"),
  ]);
  const source = `${html}\n${main}\n${app}\n${picker}\n${seatZones}\n${css}`;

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
  assert.match(source, /TF五代/);
  assert.match(source, /18:30/);
  assert.match(source, /青岛市民健身中心体育场/);
  assert.match(source, /补充信息/);
  assert.match(source, /点击区域选择/);
  assert.match(picker, /selectAriaLabel = `\$\{label\}下拉选择`/);
  assert.match(source, /资料类型/);
  assert.match(source, /seat-zone-button/);
  assert.doesNotMatch(picker, /area-quick/);
  assert.match(source, /选场次，点区域，发布换座/);
  assert.match(source, /发布场次下拉选择/);
  assert.match(app, /<SeatZonePicker/);
  assert.match(app, /compact/);
  assert.match(app, /inert/);
  assert.match(app, /Escape/);
  assert.match(app, /managementCode/);
  assert.match(app, /当前具体座位/);
  assert.match(recordTypes, /fromSeat\?: string/);
  assert.match(recordTypes, /toSeat\?: string/);
  assert.match(app, /lastDialogTriggerRef/);
  assert.match(app, /管理我的信息/);
  assert.match(app, /已换/);
  assert.match(app, /已出/);
  assert.match(app, /删除/);
  assert.doesNotMatch(source, /整个夏天，/);
  assert.doesNotMatch(source, /TF 家族相关演出、场次、地点与换座信息集中整理/);
  assert.doesNotMatch(source, /hero-meta/);
  assert.doesNotMatch(app, /areaOptions|area-quick/);
  assert.doesNotMatch(source, /hero-concert\.png/);
  assert.match(source, /隐私|脱敏/);
  assert.match(source, /demo|演示/);
  assert.match(source, /@media \(max-width: 420px\)/);
  assert.doesNotMatch(source, /App Secret|应用密钥|cfg_app|BUILTIN_FEISHU/);
  assert.doesNotMatch(source, /选择艺人或团体/);
  assert.doesNotMatch(source, /google-analytics|gtag\(|segment\.com|mixpanel/);
});

test("production build ships a private static product shell", async () => {
  const html = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
  const assetNames = await readdir(new URL("../dist/assets/", import.meta.url));
  const scripts = await Promise.all(
    assetNames
      .filter((name) => name.endsWith(".js"))
      .map((name) => readFile(new URL(`../dist/assets/${name}`, import.meta.url), "utf8")),
  );
  const source = `${html}\n${scripts.join("\n")}`;

  assert.match(html, /<title>换换 · 演唱会换座互助<\/title>/i);
  assert.match(html, /name="viewport"/i);
  assert.match(html, /演唱会同好的换座、出票与收票信息板/);
  assert.match(html, /\/og\.png/);
  assert.match(source, /换换/);
  assert.doesNotMatch(source, /波纹|lirui061202|likunrui|@gmail\.com/i);
});
