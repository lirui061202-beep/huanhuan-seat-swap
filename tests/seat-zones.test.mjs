import assert from "node:assert/strict";
import test from "node:test";

import { getSeatPlan, isSeatZone, seatPlans } from "../lib/seat-zones.mjs";

const publishableEventIds = [
  "quadrant-qingdao",
  "karry-guangzhou",
  "tmea-macao",
  "roy-nanjing",
];

test("every publishable event has an auditable seat plan", () => {
  assert.deepEqual(Object.keys(seatPlans).sort(), publishableEventIds.sort());
  for (const eventId of publishableEventIds) {
    const plan = getSeatPlan(eventId);
    assert.ok(plan);
    assert.ok(plan.sourceLabel);
    assert.ok(plan.zones.length >= 6);
    assert.equal(plan.zones.at(-1)?.value, "其他区域");
  }
});

test("Qingdao exposes the supplied fan reference section labels", () => {
  const plan = getSeatPlan("quadrant-qingdao");
  assert.equal(plan?.sourceKind, "fan-reference");
  assert.equal(plan?.layout, "stadium");
  const values = plan?.zones.map((zone) => zone.value) ?? [];
  assert.ok(values.includes("VIP2区"));
  assert.ok(values.includes("B4区"));
  assert.ok(values.includes("二层西03区"));
  assert.ok(values.includes("四层北32区"));
  assert.equal(plan?.zones.find((zone) => zone.value === "二层东18区")?.sector, "east");
  assert.equal(plan?.zones.find((zone) => zone.value === "二层北24区")?.sector, "north");
  assert.equal(plan?.zones.find((zone) => zone.value === "二层西01区")?.sector, "west");
});

test("TMEA maps every official gift package to its seating tier", () => {
  const plan = getSeatPlan("tmea-macao");
  assert.equal(plan?.sourceKind, "published-plan");
  assert.deepEqual(
    plan?.zones.slice(0, 6).map(({ value, group }) => [value, group]),
    [
      ["A礼包 · 内场", "内场"],
      ["B礼包 · 一层看台", "一层看台"],
      ["C礼包 · 二层看台", "二层看台"],
      ["D礼包 · 三层看台", "三层看台"],
      ["E礼包 · 三层看台", "三层看台"],
      ["F礼包 · 三层看台", "三层看台"],
    ],
  );
});

test("Guangzhou and Nanjing remain clearly marked fare fallbacks", () => {
  const guangzhou = getSeatPlan("karry-guangzhou");
  const nanjing = getSeatPlan("roy-nanjing");
  assert.equal(guangzhou?.sourceKind, "fare-fallback");
  assert.equal(nanjing?.sourceKind, "fare-fallback");
  assert.equal(guangzhou?.renderMode, "fare-only");
  assert.equal(nanjing?.renderMode, "fare-only");
  assert.deepEqual(
    guangzhou?.zones.slice(0, 5).map((zone) => zone.value),
    ["1980元票档", "1680元票档", "1280元票档", "921元票档", "480元票档"],
  );
  assert.deepEqual(
    nanjing?.zones.slice(0, 6).map((zone) => zone.value),
    ["1680元票档", "1380元票档", "1080元票档", "880元票档", "580元票档", "380元票档"],
  );
});

test("seat plan evidence only permits verified layout claims", () => {
  const qingdao = getSeatPlan("quadrant-qingdao");
  const tmea = getSeatPlan("tmea-macao");

  assert.equal(qingdao?.evidenceLevel, "fan-reference");
  assert.equal(qingdao?.renderMode, "spatial-reference");
  assert.equal(qingdao?.stagePosition, "top");
  assert.equal(tmea?.evidenceLevel, "published-plan");
  assert.equal(tmea?.renderMode, "tier-only");
});

test("seat selections are validated against the active event", () => {
  assert.equal(isSeatZone("quadrant-qingdao", "VIP2区"), true);
  assert.equal(isSeatZone("quadrant-qingdao", "1980元票档"), false);
  assert.equal(isSeatZone("missing-event", "VIP2区"), false);
});
