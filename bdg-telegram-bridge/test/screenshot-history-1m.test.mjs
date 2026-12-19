import test from "node:test";
import assert from "node:assert/strict";
import { screenshotHistory1m } from "../fixtures/bdg-wingo-1m-screenshot-history.mjs";

test("1-minute screenshot fixture has 30 consecutive periods and correct BIG/SMALL mapping", () => {
  assert.equal(screenshotHistory1m.length, 30);
  const ids = screenshotHistory1m.map(x => BigInt(x.period));
  for (let i = 1; i < ids.length; i++) assert.equal(ids[i] - ids[i - 1], 1n);
  for (const row of screenshotHistory1m) {
    assert.ok(row.number >= 0 && row.number <= 9);
    assert.equal(row.bigSmall, row.number >= 5 ? "BIG" : "SMALL");
    assert.equal(row.source, "user_screenshot");
  }
});

test("1-minute screenshot sample aggregate is 15 BIG and 15 SMALL", () => {
  assert.equal(screenshotHistory1m.filter(x => x.bigSmall === "BIG").length, 15);
  assert.equal(screenshotHistory1m.filter(x => x.bigSmall === "SMALL").length, 15);
});
