const TYPE_TO_LABEL = Object.freeze({ swap: "换座", sell: "出票", buy: "收票" });
const LABEL_TO_TYPE = Object.freeze({ 换座: "swap", 出票: "sell", 收票: "buy" });
const MAX = Object.freeze({ area: 80, contact: 120, note: 240, short: 80 });

const demoRecords = Object.freeze([
  {
    id: "demo-1",
    type: "swap",
    fromArea: "看台 205 · 12 排",
    toArea: "内场 B3 · 18 排",
    price: "原价互换",
    extra: "可补合理差价",
    contactMasked: "微信:bo****25",
    group: "上海线下互助",
    note: "同场次，优先连座姐妹",
    artist: "TF 家族",
    session: "上海站 · 8.24 晚场",
    status: "有效",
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
    group: "重庆同担群",
    note: "临时有事，支持走正规平台",
    artist: "TF 家族",
    session: "重庆站 · 9.07",
    status: "有效",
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
    artist: "TF 家族",
    session: "北京站 · 9.21",
    status: "有效",
    createdAt: Date.now() - 96 * 60 * 1000,
    demo: true,
  },
]);

function text(value) {
  if (Array.isArray(value)) return value.map(text).filter(Boolean).join("、");
  if (value && typeof value === "object") {
    return String(value.text ?? value.name ?? value.value ?? "").trim();
  }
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
  if (!Object.hasOwn(TYPE_TO_LABEL, type)) throw new Error("类型无效");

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
    price: limited(input.price, "票价", MAX.short),
    extra: limited(input.extra, "加价说明", MAX.short),
    contact: limited(input.contact, "联系方式", MAX.contact, { required: true }),
    group: limited(input.group, "粉丝群", MAX.short),
    note: limited(input.note, "备注", MAX.note),
    artist: limited(input.artist, "艺人", MAX.short, { required: true }),
    session: limited(input.session, "场次", MAX.short, { required: true }),
  };
}

export function toPublicRecord(record) {
  const fields = record?.fields ?? {};
  const typeLabel = text(fields.类型);
  return {
    id: text(record?.record_id ?? record?.id),
    type: LABEL_TO_TYPE[typeLabel] ?? "swap",
    fromArea: text(fields.当前区域),
    toArea: text(fields.想换区域),
    price: text(fields.票价),
    extra: text(fields.加价),
    contactMasked: maskContact(fields.联系方式),
    group: text(fields.粉丝群),
    note: text(fields.备注),
    artist: text(fields.艺人),
    session: text(fields.场次),
    status: text(fields.状态) || "有效",
    createdAt: Number(fields.创建时间 ?? record?.created_time ?? Date.now()),
  };
}

function configFrom(env = process.env) {
  return {
    appId: env.FEISHU_APP_ID,
    appSecret: env.FEISHU_APP_SECRET,
    appToken: env.FEISHU_APP_TOKEN,
    tableId: env.FEISHU_TABLE_ID,
  };
}

function configured(config) {
  return Object.values(config).every(Boolean);
}

async function feishuFetch(path, options, env) {
  const config = configFrom(env);
  if (!configured(config)) return null;

  const auth = await fetch(
    "https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal",
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ app_id: config.appId, app_secret: config.appSecret }),
    },
  );
  const authBody = await auth.json();
  if (!auth.ok || authBody.code !== 0 || !authBody.tenant_access_token) {
    throw new Error("数据服务暂时不可用");
  }

  const response = await fetch(`https://open.feishu.cn/open-apis${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${authBody.tenant_access_token}`,
      ...(options?.headers ?? {}),
    },
  });
  const body = await response.json();
  if (!response.ok || body.code !== 0) throw new Error("数据服务暂时不可用");
  return { body, config };
}

export async function listRecords(env = process.env) {
  const config = configFrom(env);
  if (!configured(config)) return { records: demoRecords.map((item) => ({ ...item })), demo: true };

  const path = `/bitable/v1/apps/${encodeURIComponent(config.appToken)}/tables/${encodeURIComponent(config.tableId)}/records?page_size=100`;
  const result = await feishuFetch(path, { method: "GET" }, env);
  return {
    records: (result?.body?.data?.items ?? []).map(toPublicRecord),
    demo: false,
  };
}

export async function createRecord(env = process.env, input) {
  const data = validateRecord(input);
  const config = configFrom(env);
  if (!configured(config)) {
    return {
      record: {
        id: `demo-${Date.now()}`,
        ...data,
        contactMasked: maskContact(data.contact),
        contact: undefined,
        status: "有效",
        createdAt: Date.now(),
        demo: true,
      },
      demo: true,
    };
  }

  const fields = {
    类型: TYPE_TO_LABEL[data.type],
    当前区域: data.fromArea,
    想换区域: data.toArea,
    票价: data.price,
    加价: data.extra,
    联系方式: data.contact,
    粉丝群: data.group,
    备注: data.note,
    艺人: data.artist,
    场次: data.session,
    状态: "有效",
    创建时间: Date.now(),
  };
  const path = `/bitable/v1/apps/${encodeURIComponent(config.appToken)}/tables/${encodeURIComponent(config.tableId)}/records`;
  const result = await feishuFetch(path, { method: "POST", body: JSON.stringify({ fields }) }, env);
  return { record: toPublicRecord(result.body.data.record), demo: false };
}

export async function getContact(env = process.env, recordId) {
  const id = limited(recordId, "记录", 80, { required: true });
  const config = configFrom(env);
  if (!configured(config) || id.startsWith("demo-")) {
    return { contact: "演示模式暂不提供联系方式", demo: true };
  }
  const path = `/bitable/v1/apps/${encodeURIComponent(config.appToken)}/tables/${encodeURIComponent(config.tableId)}/records/${encodeURIComponent(id)}`;
  const result = await feishuFetch(path, { method: "GET" }, env);
  return { contact: text(result.body.data.record.fields.联系方式), demo: false };
}
