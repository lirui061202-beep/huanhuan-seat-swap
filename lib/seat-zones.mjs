const makeZones = (values, group, start = 0, sector = "center") => values.map((value, index) => ({
  value,
  label: value,
  group,
  sector,
  position: start + index,
}));

const withOther = (zones) => [
  ...zones,
  { value: "其他区域", label: "其他区域", group: "其他", sector: "center", position: zones.length },
];

const qingdaoFloor = [
  "VIP1区", "VIP2区", "VIP3区", "VIP4区", "VIP5区", "VIP6区",
  "A1区", "A2区", "A3区", "A4区",
  "B1区", "B2区", "B3区", "B4区", "B5区", "B6区",
  "C1区", "C2区", "C3区", "C4区", "C5区", "C6区",
];

const qingdaoEast = (level) => [23, 22, 21, 20, 19, 18].map((number) => `${level}东${number}区`);
const qingdaoNorth = (level) => [24, 25, 26, 27, 28, 29, 30, 31, 32].map((number) => `${level}北${number}区`);
const qingdaoWest = (level) => ["01", "02", "03", "05", "06", "A3"].map((number) => `${level}西${number}区`);

export const seatPlans = {
  "quadrant-qingdao": {
    sourceKind: "fan-reference",
    evidenceLevel: "fan-reference",
    renderMode: "spatial-reference",
    stagePosition: "top",
    sourceLabel: "粉丝划区参考 · 以票面为准",
    sourceUrl: null,
    layout: "stadium",
    stageLabel: "舞台",
    zones: withOther([
      ...makeZones(qingdaoFloor, "内场", 0, "floor"),
      ...makeZones(qingdaoEast("二层"), "二层看台", qingdaoFloor.length, "east"),
      ...makeZones(qingdaoNorth("二层"), "二层看台", qingdaoFloor.length + 6, "north"),
      ...makeZones(qingdaoWest("二层"), "二层看台", qingdaoFloor.length + 15, "west"),
      ...makeZones(qingdaoEast("四层"), "四层看台", qingdaoFloor.length + 21, "east"),
      ...makeZones(qingdaoNorth("四层"), "四层看台", qingdaoFloor.length + 27, "north"),
      ...makeZones(qingdaoWest("四层"), "四层看台", qingdaoFloor.length + 36, "west"),
    ]),
  },
  "karry-guangzhou": {
    sourceKind: "fare-fallback",
    evidenceLevel: "fare-fallback",
    renderMode: "fare-only",
    sourceLabel: "大麦票档示意 · 区号待出票图",
    sourceUrl: "https://ent.sina.cn/2026-07-30/detail-inikphns9777373.d.html",
    layout: "arena",
    stageLabel: "四面台",
    zones: withOther(makeZones([
      "1980元票档", "1680元票档", "1280元票档", "921元票档", "480元票档",
    ], "官方票档")),
  },
  "tmea-macao": {
    sourceKind: "published-plan",
    evidenceLevel: "published-plan",
    renderMode: "tier-only",
    sourceLabel: "公开礼包分区 · 随机配座",
    sourceUrl: "https://am.bendibao.com/xiuxian/2026722/3321.shtm",
    layout: "arena",
    stageLabel: "主舞台",
    zones: withOther([
      ...makeZones(["A礼包 · 内场"], "内场"),
      ...makeZones(["B礼包 · 一层看台"], "一层看台", 1),
      ...makeZones(["C礼包 · 二层看台"], "二层看台", 2),
      ...makeZones(["D礼包 · 三层看台", "E礼包 · 三层看台", "F礼包 · 三层看台"], "三层看台", 3),
    ]),
  },
  "roy-nanjing": {
    sourceKind: "fare-fallback",
    evidenceLevel: "fare-fallback",
    renderMode: "fare-only",
    sourceLabel: "大麦票档示意 · 区号待出票图",
    sourceUrl: "https://nj.bendibao.com/xiuxian/2026721/182053.shtm",
    layout: "stadium",
    stageLabel: "舞台",
    zones: withOther(makeZones([
      "1680元票档", "1380元票档", "1080元票档", "880元票档", "580元票档", "380元票档",
    ], "官方票档")),
  },
};

export function getSeatPlan(eventId) {
  return seatPlans[eventId] ?? null;
}

export function isSeatZone(eventId, value) {
  const plan = getSeatPlan(eventId);
  return Boolean(plan && plan.zones.some((zone) => zone.value === value));
}
