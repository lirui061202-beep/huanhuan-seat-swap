import assert from "node:assert/strict";
import test from "node:test";

import { createRecordsApi } from "../lib/netlify-api.mjs";

function createMemoryStore(seed = []) {
  const values = new Map(seed.map((record) => [`records/${record.id}`, structuredClone(record)]));
  return {
    async list({ prefix }) {
      return {
        blobs: [...values.keys()]
          .filter((key) => key.startsWith(prefix))
          .map((key) => ({ key })),
      };
    },
    async get(key) {
      const value = values.get(key);
      return value ? structuredClone(value) : null;
    },
    async setJSON(key, value) {
      values.set(key, structuredClone(value));
    },
    async delete(key) {
      values.delete(key);
    },
  };
}

const validSubmission = {
  type: "swap",
  fromArea: "看台 205 · 12 排",
  toArea: "内场 B3 · 18 排",
  price: "原价互换",
  extra: "可补合理差价",
  contact: "微信:bowen12345",
  group: "上海同好",
  note: "同场次交换",
  artist: "TF 家族",
  session: "上海站 19:00",
};

test("creates a record without exposing its full contact", async () => {
  const store = createMemoryStore();
  const api = createRecordsApi({
    openStore: () => store,
    now: () => 1786464000000,
    randomId: () => "record-1",
  });

  const response = await api.records(new Request("https://example.test/api/records", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(validSubmission),
  }));
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(body.record.id, "record-1");
  assert.equal(body.record.contactMasked, "微信:bo****45");
  assert.equal(JSON.stringify(body).includes("bowen12345"), false);
});

test("creates a one-time management code without leaking its stored digest", async () => {
  const store = createMemoryStore();
  const api = createRecordsApi({
    openStore: () => store,
    randomId: () => "record-1",
    randomManagementCode: () => "manage-code-1",
  });

  const response = await api.records(new Request("https://example.test/api/records", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(validSubmission),
  }));
  const body = await response.json();
  const stored = await store.get("records/record-1");

  assert.equal(response.status, 201);
  assert.equal(body.managementCode, "manage-code-1");
  assert.equal(JSON.stringify(body.record).includes("manage-code-1"), false);
  assert.notEqual(stored.managementCodeHash, "manage-code-1");
  assert.equal(JSON.stringify(body).includes(stored.managementCodeHash), false);
});

test("valid management code closes a record and blocks its contact", async () => {
  const store = createMemoryStore();
  const api = createRecordsApi({
    openStore: () => store,
    randomId: () => "record-1",
    randomManagementCode: () => "manage-code-1",
  });
  await api.records(new Request("https://example.test/api/records", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(validSubmission),
  }));

  const managed = await api.records(new Request("https://example.test/api/records", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: "record-1", managementCode: "manage-code-1", action: "completed-swap" }),
  }));
  const contact = await api.contact(new Request("https://example.test/api/contact?id=record-1"));

  assert.equal(managed.status, 200);
  assert.deepEqual(await managed.json(), { status: "completed-swap" });
  assert.equal(contact.status, 404);
});

test("rejects a wrong management code and deletes only with the right one", async () => {
  const store = createMemoryStore([{
    id: "record-1",
    ...validSubmission,
    status: "active",
    managementCodeHash: "hash:expected",
    createdAt: 1786464000000,
  }]);
  const api = createRecordsApi({
    openStore: () => store,
    hashManagementCode: async (value) => `hash:${value}`,
  });

  const wrong = await api.records(new Request("https://example.test/api/records", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: "record-1", managementCode: "wrong", action: "delete" }),
  }));
  assert.equal(wrong.status, 404);
  assert.equal((await store.get("records/record-1")).status, "active");

  const removed = await api.records(new Request("https://example.test/api/records", {
    method: "PATCH",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: "record-1", managementCode: "expected", action: "delete" }),
  }));

  assert.equal(removed.status, 200);
  assert.equal(await store.get("records/record-1"), null);
});

test("lists only the newest 100 active records", async () => {
  const seed = Array.from({ length: 105 }, (_, index) => ({
    id: `record-${index}`,
    type: "sell",
    fromArea: `看台 ${index}`,
    toArea: "",
    price: "680",
    extra: "",
    contact: `wx:user${index}`,
    group: "",
    note: "",
    artist: "TF 家族",
    session: "上海站",
    status: index === 104 ? "hidden" : "active",
    createdAt: 1786464000000 + index,
  }));
  const api = createRecordsApi({ openStore: () => createMemoryStore(seed) });

  const response = await api.records(new Request("https://example.test/api/records"));
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.records.length, 100);
  assert.equal(body.records[0].id, "record-103");
  assert.equal(body.records.at(-1).id, "record-4");
  assert.equal(JSON.stringify(body).includes("wx:user"), false);
});

test("rejects invalid submissions before storage", async () => {
  const api = createRecordsApi({ openStore: () => createMemoryStore() });
  const response = await api.records(new Request("https://example.test/api/records", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ ...validSubmission, contact: "" }),
  }));

  assert.equal(response.status, 400);
  assert.equal(typeof (await response.json()).error, "string");
});

test("reveals one active record contact by id", async () => {
  const store = createMemoryStore([{
    id: "record-1",
    ...validSubmission,
    status: "active",
    createdAt: 1786464000000,
  }]);
  const api = createRecordsApi({ openStore: () => store });

  const response = await api.contact(new Request("https://example.test/api/contact?id=record-1"));

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { contact: "微信:bowen12345" });
});

test("returns 404 for a missing contact and 400 for an invalid id", async () => {
  const api = createRecordsApi({ openStore: () => createMemoryStore() });

  const missing = await api.contact(new Request("https://example.test/api/contact?id=record-404"));
  const invalid = await api.contact(new Request("https://example.test/api/contact?id=../../secret"));

  assert.equal(missing.status, 404);
  assert.equal(invalid.status, 400);
});

test("returns a stable 503 response when storage fails", async () => {
  const api = createRecordsApi({
    openStore: () => ({
      async list() { throw new Error("storage offline"); },
      async get() { throw new Error("storage offline"); },
      async setJSON() { throw new Error("storage offline"); },
    }),
  });

  const records = await api.records(new Request("https://example.test/api/records"));
  const contact = await api.contact(new Request("https://example.test/api/contact?id=record-1"));

  assert.equal(records.status, 503);
  assert.equal(contact.status, 503);
  assert.deepEqual(await records.json(), { error: "暂时无法读取换换信息" });
  assert.deepEqual(await contact.json(), { error: "暂时无法读取联系方式" });
});
