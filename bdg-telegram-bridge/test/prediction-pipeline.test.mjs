import test from "node:test";
import assert from "node:assert/strict";
import { createPredictionPipeline, createPredictionEvaluator } from "../src/prediction-pipeline.mjs";
import { createIndependentSchedulers } from "../src/prediction-engine.mjs";

const records = [...Array(20).fill("Red"), ...Array(10).fill("Green")]
  .map((result, index) => ({ period: "H-" + index, declaredAt: "2026-12-18T00:00:00Z", result }));

test("pipeline drafts only after 30 declared history records", async () => {
  const pipeline = createPredictionPipeline({
    historyProvider: async () => records,
    periodProvider: async () => "NEXT-1"
  });
  const result = await pipeline.runCycle("Win Go 30s");
  assert.equal(result.status, "DRAFT_ONLY");
  assert.equal(result.channel, "@Earn_Refer_India");
});

test("pipeline returns insufficient data without posting", async () => {
  let sent = 0;
  const pipeline = createPredictionPipeline({
    historyProvider: async () => records.slice(0, 5),
    periodProvider: async () => "NEXT-2",
    autoPost: true,
    sendTelegramMessage: async () => { sent++; return { ok: true, messageId: 1 }; }
  });
  assert.equal((await pipeline.runCycle("Win Go 1Min")).status, "INSUFFICIENT_DATA");
  assert.equal(sent, 0);
});

test("auto-post requires successful Telegram receipt and deduplicates period", async () => {
  const deliveries = [];
  const pipeline = createPredictionPipeline({
    historyProvider: async () => records,
    periodProvider: async () => "NEXT-3",
    autoPost: true,
    sendTelegramMessage: async (channel, message) => {
      deliveries.push({ channel, message });
      return { ok: true, messageId: 44 };
    }
  });
  const first = await pipeline.runCycle("Win Go 1Min");
  const second = await pipeline.runCycle("Win Go 1Min");
  assert.equal(first.status, "POSTED");
  assert.equal(first.channel, "@EarnReferIndiaOffers63");
  assert.equal(second.status, "DUPLICATE");
  assert.equal(deliveries.length, 1);
});

test("evaluator compares a later declared result to the saved estimate", () => {
  const evaluator = createPredictionEvaluator();
  evaluator.recordPrediction({
    status: "ESTIMATE_READY", game: "Win Go 30s", period: "E-1",
    candidates: [{ outcome: "Red" }, { outcome: "Green" }]
  });
  assert.deepEqual(evaluator.evaluateResult({ game: "Win Go 30s", period: "E-1", result: "Green" }), {
    status: "EVALUATED", game: "Win Go 30s", period: "E-1",
    actualResult: "Green", hit: true, topCandidateHit: false
  });
});

test("draft includes the configured owner board link", async () => {
  const pipeline = createPredictionPipeline({
    historyProvider: async () => records,
    periodProvider: async () => "NEXT-BOARD",
    boardUrl: "https://board.example.in/win-go"
  });
  const result = await pipeline.runCycle("Win Go 30s");
  assert.equal(result.status, "DRAFT_ONLY");
  assert.match(result.message, /Open our board: https:\/\/board\.example\.in\/win-go/);
});

test("draft rejects a non-HTTPS owner board link", async () => {
  const pipeline = createPredictionPipeline({
    historyProvider: async () => records,
    periodProvider: async () => "NEXT-INSECURE",
    boardUrl: "http://board.example.in/win-go"
  });
  await assert.rejects(() => pipeline.runCycle("Win Go 30s"), /Board URL must use HTTPS/);
});


test("independent schedulers use 30s and 60s intervals and stop cleanly", () => {
  const scheduled = [];
  const cleared = [];
  const statuses = [];
  const timers = {
    setInterval(callback, intervalMs) {
      const handle = { callback, intervalMs };
      scheduled.push(handle);
      return handle;
    },
    clearInterval(handle) { cleared.push(handle); }
  };
  const scheduler = createIndependentSchedulers({
    runCycle: async () => ({ status: "DRAFT_ONLY" }),
    onStatus: status => statuses.push(status),
    timers
  });

  assert.deepEqual(scheduler.intervals(), {
    "Win Go 30s": 30_000,
    "Win Go 1Min": 60_000
  });
  scheduler.start();
  assert.deepEqual(scheduled.map(item => item.intervalMs), [30_000, 60_000]);
  scheduler.start();
  assert.equal(scheduled.length, 2, "start must not create duplicate timers");

  scheduler.stop();
  assert.equal(cleared.length, 2);
  assert.equal(statuses.filter(item => item.status === "SCHEDULER_STARTED").length, 2);
  assert.equal(statuses.filter(item => item.status === "SCHEDULER_STOPPED").length, 2);
});


test("scheduler prevents overlapping ticks for the same game", async () => {
  let release;
  let calls = 0;
  const scheduler = createIndependentSchedulers({
    runCycle: async () => {
      calls++;
      await new Promise(resolve => { release = resolve; });
      return { status: "DRAFT_ONLY" };
    },
    timers: { setInterval: () => 1, clearInterval: () => {} }
  });

  const first = scheduler.tickNow("Win Go 30s");
  await Promise.resolve();
  const overlapping = await scheduler.tickNow("Win Go 30s");
  assert.equal(overlapping, undefined);
  assert.equal(calls, 1);
  release();
  await first;
  await scheduler.tickNow("Win Go 30s");
  assert.equal(calls, 2);
});

test("scheduler reports cycle errors and remains usable afterward", async () => {
  let calls = 0;
  const statuses = [];
  const scheduler = createIndependentSchedulers({
    runCycle: async () => {
      calls++;
      if (calls === 1) throw new Error("provider temporarily unavailable");
      return { status: "DRAFT_ONLY" };
    },
    onStatus: status => statuses.push(status),
    timers: { setInterval: () => 1, clearInterval: () => {} }
  });

  await scheduler.tickNow("Win Go 1Min");
  await scheduler.tickNow("Win Go 1Min");
  assert.equal(calls, 2);
  assert.equal(statuses[0].status, "CYCLE_ERROR");
  assert.match(statuses[0].error, /provider temporarily unavailable/);
  assert.equal(statuses[1].status, "CYCLE_COMPLETE");
});
