import assert from "node:assert/strict";
import test from "node:test";

import {
  maskContact,
  toDatabaseRecord,
  toPublicRecord,
  validateRecord,
} from "../lib/records.mjs";

test("masks contact details without exposing the original value", () => {
  assert.equal(maskContact("微信:bowen12345"), "微信:bo****45");
  assert.equal(maskContact("13812345678"), "13****78");
});

test("list records never expose a full contact", () => {
  const record = toPublicRecord({
    id: 18,
    type: "swap",
    fromArea: "看台 A 区",
    toArea: "内场 B 区",
    fromSeat: "12 排 18 座",
    toSeat: "10 排 08 座",
    contact: "微信:bowen12345",
    artist: "TF 家族",
    session: "上海站",
    status: "active",
    createdAt: 1786460000000,
  });

  assert.equal(record.contactMasked, "微信:bo****45");
  assert.equal(record.fromSeat, "12 排 18 座");
  assert.equal(record.toSeat, "10 排 08 座");
  assert.equal("contact" in record, false);
  assert.equal(JSON.stringify(record).includes("bowen12345"), false);
});

test("maps validated submissions to managed database values", () => {
  const values = toDatabaseRecord({
    type: "sell",
    fromArea: "看台 112",
    toArea: "",
    fromSeat: "12 排 18 座",
    price: "680",
    extra: "不加价",
    contact: "QQ:271828",
    group: "同好群",
    note: "支持正规平台",
    artist: "TF 家族",
    session: "重庆站",
  });

  assert.equal(values.type, "sell");
  assert.equal(values.status, "active");
  assert.equal(values.contact, "QQ:271828");
  assert.equal(values.fromSeat, "12 排 18 座");
  assert.equal(typeof values.createdAt, "number");
});

test("validates allowed types and required fields", () => {
  const valid = validateRecord({
    type: "swap",
    fromArea: "看台 A 区",
    toArea: "内场 B 区",
    contact: "微信:bowen12345",
    artist: "TF 家族",
    session: "上海站",
  });

  assert.equal(valid.type, "swap");
  assert.equal(valid.fromArea, "看台 A 区");
  assert.throws(
    () => validateRecord({ ...valid, type: "admin" }),
    /类型无效/,
  );
  assert.throws(
    () => validateRecord({ ...valid, contact: "" }),
    /联系方式/,
  );
});

test("rejects oversized text instead of forwarding it", () => {
  assert.throws(
    () =>
      validateRecord({
        type: "sell",
        fromArea: "A".repeat(81),
        toArea: "",
        contact: "wx:test",
        artist: "TF 家族",
        session: "重庆站",
      }),
    /当前区域/,
  );
});
