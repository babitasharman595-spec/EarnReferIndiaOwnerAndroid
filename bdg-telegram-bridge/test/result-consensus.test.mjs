import test from "node:test";
import assert from "node:assert/strict";
import { verifyThreeSourceResult } from "../src/result-consensus.mjs";

const record = (sourceId, number = 7, period = "P-100") => ({
  game: "Win Go 30s", period, number, sourceId, declaredAt: "2026-12-21T10:00:00Z"
});

test("verifies a declared result only when three independent sources agree", async () => {
  const providers = ["feed-a", "feed-b", "feed-c"].map(id => async () => record(id));
  const result = await verifyThreeSourceResult({ providers, game: "Win Go 30s", period: "P-100" });
  assert.equal(result.status, "VERIFIED");
  assert.equal(result.number, 7);
  assert.equal(result.bigSmall, "BIG");
  assert.equal(result.verifiedBy.length, 3);
});

test("rejects disagreement instead of guessing a result", async () => {
  const providers = [async () => record("a", 7), async () => record("b", 2), async () => record("c", 7)];
  const result = await verifyThreeSourceResult({ providers, game: "Win Go 30s", period: "P-100" });
  assert.equal(result.status, "CONFLICT");
  assert.equal(result.reason, "RESULT_DISAGREEMENT");
});

test("rejects reused source identities", async () => {
  const providers = ["same", "same", "third"].map(id => async () => record(id));
  const result = await verifyThreeSourceResult({ providers, game: "Win Go 30s", period: "P-100" });
  assert.equal(result.status, "REJECTED");
  assert.equal(result.reason, "SOURCE_NOT_INDEPENDENT");
});

test("rejects period mismatch", async () => {
  const providers = [async () => record("a"), async () => record("b", 7, "P-99"), async () => record("c")];
  const result = await verifyThreeSourceResult({ providers, game: "Win Go 30s", period: "P-100" });
  assert.equal(result.status, "REJECTED");
  assert.equal(result.reason, "GAME_OR_PERIOD_MISMATCH");
});
