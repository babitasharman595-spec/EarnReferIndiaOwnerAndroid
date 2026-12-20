import test from "node:test";
import assert from "node:assert/strict";
import { normalizeDeclaredResult, sortDeclaredHistory } from "../src/result-normalizer.mjs";

// Values transcribed from the user's supplied BDG screenshots.
// These are UI-observed examples, not a verified live results feed.
const observed30s = [
  { game: "Win Go 30s", period: "20261218100052156", number: 0, declaredAt: "2026-12-18T17:14:00Z" },
  { game: "Win Go 30s", period: "20261218100052155", number: 0, declaredAt: "2026-12-18T17:13:30Z" },
  { game: "Win Go 30s", period: "20261218100052154", number: 8, declaredAt: "2026-12-18T17:13:00Z" }
];
const observed1m = [
  { game: "Win Go 1Min", period: "20261218100011078", number: 0, declaredAt: "2026-12-18T17:18:00Z" },
  { game: "Win Go 1Min", period: "20261218100011077", number: 9, declaredAt: "2026-12-18T17:17:00Z" },
  { game: "Win Go 1Min", period: "20261218100011076", number: 1, declaredAt: "2026-12-18T17:16:00Z" },
  { game: "Win Go 1Min", period: "20261218100011075", number: 7, declaredAt: "2026-12-18T17:15:00Z" }
];

test("maps screenshot-observed Win Go numbers to displayed BIG/SMALL", () => {
  assert.deepEqual(observed30s.map(x => normalizeDeclaredResult(x).bigSmall), ["SMALL", "SMALL", "BIG"]);
  assert.deepEqual(observed1m.map(x => normalizeDeclaredResult(x).bigSmall), ["SMALL", "BIG", "SMALL", "BIG"]);
});

test("keeps 30-second and 1-minute histories isolated", () => {
  const a = sortDeclaredHistory(observed30s);
  const b = sortDeclaredHistory(observed1m);
  assert.ok(a.every(x => x.game === "Win Go 30s"));
  assert.ok(b.every(x => x.game === "Win Go 1Min"));
  assert.equal(a.length, 3);
  assert.equal(b.length, 4);
});

test("rejects invalid number and duplicate period", () => {
  assert.throws(() => normalizeDeclaredResult({ ...observed30s[0], number: 12 }), /0 to 9/);
  assert.throws(() => sortDeclaredHistory([observed1m[0], observed1m[0]]), /Duplicate period/);
});
