const TYPES = Object.freeze(["swap", "sell", "buy"]);
const MAX = Object.freeze({ area: 80, seat: 80, contact: 120, note: 240, short: 80 });

export const demoRecords = Object.freeze([
  {
    id: "demo-1",
    type: "swap",
    fromArea: "看台 205 · 12 排",
    toArea: "内场 B3 · 18 排",
    price: "原价互换",
    extra: "可补合理差价",
    contactMasked: "微信:bo****25",
    group: "南京线下互助",
    note: "同场次，优先连座姐妹",
    artist: "王源「宇宙超级无敌大大狂欢」",
    session: "8月22日 · 周六 19:00",
    status: "active",
    createdAt: Date.now() - 18 * 60 * 1000,
    demo: true,
  },
  {
    id: "demo-2",
    type: "sell",
    fromArea: "看台 112 · 6 排",
    toArea: "",
    price: "¥680",
    extra: "不加价",
    contactMasked: "QQ:27****18",
    group: "广州同好群",
    note: "临时有事，支持走正规平台",
    artist: "王俊凯「当·潮汐漫溢」",
    session: "8月15日 · 周六 19:00",
    status: "active",
    createdAt: Date.now() - 52 * 60 * 1000,
    demo: true,
  },
  {
    id: "demo-3",
    type: "buy",
    fromArea: "",
    toArea: "内场 A 区或 B 区",
    price: "预算 ¥1280",
    extra: "可接受小幅溢价",
    contactMasked: "微信:st****ar",
    group: "",
    note: "单张即可，收当日场",
    artist: "TF家族四代「第肆象限」",
    session: "8月16日 · 周日 18:30",
    status: "active",
    createdAt: Date.now() - 96 * 60 * 1000,
    demo: true,
  },
]);

function text(value) {
  return String(value ?? "").trim();
}

function limited(value, label, max, { required = false } = {}) {
  const result = text(value);
  if (required && !result) throw new Error(`${label}不能为空`);
  if (result.length > max) throw new Error(`${label}不能超过 ${max} 个字符`);
  return result;
}

export function maskContact(value) {
  const raw = text(value);
  if (!raw) return "未公开";
  const colon = raw.match(/^([^:：]{1,10}[:：])(.*)$/);
  const prefix = colon?.[1] ?? "";
  const body = colon?.[2] ?? raw;
  if (body.length <= 4) return `${prefix}${body[0] ?? ""}***`;
  return `${prefix}${body.slice(0, 2)}****${body.slice(-2)}`;
}

export function validateRecord(input = {}) {
  const type = text(input.type);
  if (!TYPES.includes(type)) throw new Error("类型无效");
  const fromArea = limited(input.fromArea, "当前区域", MAX.area, {
    required: type !== "buy",
  });
  const toArea = limited(input.toArea, "想换区域", MAX.area, {
    required: type !== "sell",
  });

  return {
    type,
    fromArea,
    toArea,
    fromSeat: limited(input.fromSeat, "当前具体座位", MAX.seat),
    toSeat: limited(input.toSeat, "想换具体座位", MAX.seat),
    price: limited(input.price, "票价", MAX.short),
    extra: limited(input.extra, "加价说明", MAX.short),
    contact: limited(input.contact, "联系方式", MAX.contact, { required: true }),
    group: limited(input.group, "粉丝群", MAX.short),
    note: limited(input.note, "备注", MAX.note),
    artist: limited(input.artist, "艺人", MAX.short, { required: true }),
    session: limited(input.session, "场次", MAX.short, { required: true }),
  };
}

export function toDatabaseRecord(input) {
  const data = validateRecord(input);
  return {
    ...data,
    status: "active",
    createdAt: Date.now(),
  };
}

export function toPublicRecord(row) {
  return {
    id: text(row.id),
    type: TYPES.includes(row.type) ? row.type : "swap",
    fromArea: text(row.fromArea),
    toArea: text(row.toArea),
    fromSeat: text(row.fromSeat),
    toSeat: text(row.toSeat),
    price: text(row.price),
    extra: text(row.extra),
    contactMasked: maskContact(row.contact),
    group: text(row.group),
    note: text(row.note),
    artist: text(row.artist),
    session: text(row.session),
    status: text(row.status) || "active",
    createdAt: Number(row.createdAt ?? Date.now()),
  };
}

export function publicCreatedRecord(row) {
  return toPublicRecord(row);
}
