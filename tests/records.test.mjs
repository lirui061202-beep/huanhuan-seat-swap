import assert from "node:assert/strict";
import test from "node:test";

import {
  maskContact,
  toPublicRecord,
  validateRecord,
} from "../lib/records.mjs";

test("masks contact details without exposing the original value", () => {
  assert.equal(maskContact("微信:bowen12345"), "微信:bo****45");
  assert.equal(maskContact("13812345678"), "13****78");
});

test("list records never expose a full contact", () => {
  const record = toPublicRecord({
    record_id: "rec_demo",
    fields: {
      类型: "换座",
      当前区域: "看台 A 区",
      想换区域: "内场 B 区",
      联系方式: "微信:bowen12345",
      艺人: "TF 家族",
      场次: "上海站",
      状态: "有效",
    },
  });

  assert.equal(record.contactMasked, "微信:bo****45");
  assert.equal("contact" in record, false);
  assert.equal(JSON.stringify(record).includes("bowen12345"), false);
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
