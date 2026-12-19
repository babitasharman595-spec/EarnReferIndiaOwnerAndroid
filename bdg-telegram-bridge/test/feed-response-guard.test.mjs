import test from "node:test";
import assert from "node:assert/strict";
import { unwrapPublicFeedResponse } from "../src/index.mjs";

test("explicitly blocks public API signature rejection instead of treating HTTP 200 as live data", () => {
  assert.throws(
    () => unwrapPublicFeedResponse({ code: 5, msg: "Wrong signature", msgCode: 3 }),
    /BDG_FEED_BLOCKED: upstream code 5: Wrong signature/
  );
});

test("unwraps a successful public feed envelope", () => {
  const data = { game: "Win Go 30s", period: "1234567890123", result: "BIG", declaredAt: "2026-12-18T18:00:00Z" };
  assert.deepEqual(unwrapPublicFeedResponse({ code: 0, data }), data);
});

test("accepts a direct normalized payload for adapters that do not wrap responses", () => {
  const data = { game: "Win Go 1Min", period: "1234567890124", result: "SMALL", declaredAt: "2026-12-18T18:01:00Z" };
  assert.deepEqual(unwrapPublicFeedResponse(data), data);
});
