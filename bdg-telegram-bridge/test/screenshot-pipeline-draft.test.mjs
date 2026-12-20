import test from "node:test";
import assert from "node:assert/strict";
import { createPredictionPipeline } from "../src/prediction-pipeline.mjs";
import { screenshotHistory30s } from "../fixtures/bdg-wingo-30s-screenshot-history.mjs";
import { screenshotHistory1m } from "../fixtures/bdg-wingo-1m-screenshot-history.mjs";

function records(rows) {
  return rows.map(row => ({
    period: row.period,
    declaredAt: "2026-12-18T17:30:00.000Z",
    result: row.bigSmall
  }));
}

test("30-second screenshot history creates a draft for the next shown period", async () => {
  const pipeline = createPredictionPipeline({
    historyProvider: async game => {
      assert.equal(game, "Win Go 30s");
      return records(screenshotHistory30s);
    },
    periodProvider: async game => {
      assert.equal(game, "Win Go 30s");
      return "20261218100052162"
    }
  });
  const result = await pipeline.runCycle("Win Go 30s");
  assert.equal(result.status, "DRAFT_ONLY");
  assert.equal(result.prediction.sampleSize, 30);
  assert.match(result.message, /20261218100052162/);
  assert.match(result.message, /Not betting advice/);
});

test("1-minute screenshot history creates a separate draft for the next shown period", async () => {
  const pipeline = createPredictionPipeline({
    historyProvider: async game => {
      assert.equal(game, "Win Go 1Min");
      return records(screenshotHistory1m);
    },
    periodProvider: async game => {
      assert.equal(game, "Win Go 1Min");
      return "20261218100011089"
    }
  });
  const result = await pipeline.runCycle("Win Go 1Min");
  assert.equal(result.status, "DRAFT_ONLY");
  assert.equal(result.prediction.sampleSize, 30);
  assert.match(result.message, /20261218100011089/);
  assert.match(result.message, /Not betting advice/);
});

test("draft-only screenshot validation never sends Telegram messages", async () => {
  let sends = 0;
  const pipeline = createPredictionPipeline({
    historyProvider: async game => records(game === "Win Go 30s" ? screenshotHistory30s : screenshotHistory1m),
    periodProvider: async game => game === "Win Go 30s" ? "P30" : "P60",
    sendTelegramMessage: async () => { sends++; return { ok: true, messageId: 1 }; }
  });
  await pipeline.runCycle("Win Go 30s");
  await pipeline.runCycle("Win Go 1Min");
  assert.equal(sends, 0);
});
