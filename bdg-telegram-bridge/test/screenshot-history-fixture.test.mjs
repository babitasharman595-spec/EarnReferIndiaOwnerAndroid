import test from "node:test";
import assert from "node:assert/strict";
import { screenshotHistory30s } from "../fixtures/bdg-wingo-30s-screenshot-history.mjs";

test("30s screenshot fixture has 30 consecutive periods and correct BIG/SMALL mapping", () => {
  assert.equal(screenshotHistory30s.length, 30);
  const ids = screenshotHistory30s.map(x => BigInt(x.period));
  for (let i = 1; i < ids.length; i++) assert.equal(ids[i] - ids[i - 1], 1n);
  for (const row of screenshotHistory30s) {
    assert.ok(row.number >= 0 && row.number <= 9);
    assert.equal(row.bigSmall, row.number >= 5 ? "BIG" : "SMALL");
  }
});

test("30s screenshot sample aggregate is 14 BIG and 16 SMALL", () => {
  assert.equal(screenshotHistory30s.filter(x => x.bigSmall === "BIG").length, 14);
  assert.equal(screenshotHistory30s.filter(x => x.bigSmall === "SMALL").length, 16);
});

test("fixture is explicitly labeled as screenshot evidence, not live feed", () => {
  assert.ok(screenshotHistory30s.every(x => x.source === "user_screenshot"));
});
