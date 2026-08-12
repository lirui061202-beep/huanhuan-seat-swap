import {
  publicCreatedRecord,
  toDatabaseRecord,
  toPublicRecord,
} from "./records.mjs";

const RECORD_PREFIX = "records/";
const ID_PATTERN = /^[a-zA-Z0-9_-]{1,100}$/;
const MANAGEMENT_ACTIONS = new Set(["completed-swap", "completed-sale", "delete"]);

function json(body, status = 200) {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

async function defaultHashManagementCode(value) {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function managementInput(input) {
  const id = String(input?.id ?? "");
  const managementCode = String(input?.managementCode ?? "");
  const action = String(input?.action ?? "");
  if (!ID_PATTERN.test(id) || !managementCode || managementCode.length > 200 || !MANAGEMENT_ACTIONS.has(action)) return null;
  return { id, managementCode, action };
}

export function createRecordsApi({
  openStore,
  now = () => Date.now(),
  randomId = () => crypto.randomUUID(),
  randomManagementCode = () => crypto.randomUUID().replaceAll("-", ""),
  hashManagementCode = defaultHashManagementCode,
} = {}) {
  if (typeof openStore !== "function") {
    throw new TypeError("openStore must be a function");
  }

  async function listRecords() {
    try {
      const store = openStore();
      const result = await store.list({ prefix: RECORD_PREFIX });
      const rows = await Promise.all(
        (result.blobs ?? []).map(({ key }) => store.get(key, { type: "json" })),
      );
      const records = rows
        .filter((row) => row && row.status === "active")
        .sort((left, right) => Number(right.createdAt) - Number(left.createdAt))
        .slice(0, 100)
        .map(toPublicRecord);
      return json({ records });
    } catch {
      return json({ error: "暂时无法读取换换信息" }, 503);
    }
  }

  async function createRecord(request) {
    let values;
    try {
      values = toDatabaseRecord(await request.json());
    } catch (error) {
      return json({ error: error instanceof Error ? error.message : "提交内容无效" }, 400);
    }

    try {
      const id = randomId();
      const managementCode = randomManagementCode();
      const managementCodeHash = await hashManagementCode(managementCode);
      const record = { ...values, id, managementCodeHash, createdAt: now() };
      await openStore().setJSON(`${RECORD_PREFIX}${id}`, record);
      return json({ record: publicCreatedRecord(record), managementCode }, 201);
    } catch {
      return json({ error: "暂时无法提交，请稍后再试" }, 503);
    }
  }

  async function manageRecord(request) {
    let input;
    try {
      input = managementInput(await request.json());
    } catch {
      input = null;
    }
    if (!input) return json({ error: "管理信息无效" }, 400);

    try {
      const store = openStore();
      const key = `${RECORD_PREFIX}${input.id}`;
      const record = await store.get(key, { type: "json" });
      if (!record || record.status !== "active" || !record.managementCodeHash) return json({ error: "记录不存在或已失效" }, 404);
      const managementCodeHash = await hashManagementCode(input.managementCode);
      if (managementCodeHash !== record.managementCodeHash) return json({ error: "记录不存在或已失效" }, 404);

      if (input.action === "delete") {
        await store.delete(key);
      } else {
        await store.setJSON(key, { ...record, status: input.action, closedAt: now() });
      }
      return json({ status: input.action });
    } catch {
      return json({ error: "暂时无法管理这条信息" }, 503);
    }
  }

  async function records(request) {
    if (request.method === "GET") return listRecords();
    if (request.method === "POST") return createRecord(request);
    if (request.method === "PATCH") return manageRecord(request);
    return json({ error: "请求方法不支持" }, 405);
  }

  async function contact(request) {
    const id = new URL(request.url).searchParams.get("id") ?? "";
    if (!ID_PATTERN.test(id)) return json({ error: "记录无效" }, 400);

    try {
      const record = await openStore().get(`${RECORD_PREFIX}${id}`, { type: "json" });
      if (!record || record.status !== "active") {
        return json({ error: "记录不存在" }, 404);
      }
      return json({ contact: String(record.contact ?? "") });
    } catch {
      return json({ error: "暂时无法读取联系方式" }, 503);
    }
  }

  return { contact, records };
}
