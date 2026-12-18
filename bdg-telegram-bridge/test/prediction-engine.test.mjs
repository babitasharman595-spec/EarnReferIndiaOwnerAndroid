import test from "node:test";
import assert from "node:assert/strict";
import { createPredictionEngine, createIndependentSchedulers, formatPredictionPost } from "../src/prediction-engine.mjs";

test("requires sufficient real history before producing an estimate", () => {
  const engine = createPredictionEngine();
  const result = engine.predict({ game: "Win Go 30s", period: "P-1", history: ["Red", "Green"] });
  assert.equal(result.status, "INSUFFICIENT_DATA");
  assert.equal(result.required, 30);
});

test("produces a frequency estimate from supplied history, not invented outcomes", () => {
  const engine = createPredictionEngine();
  const history = [...Array(20).fill("Red"), ...Array(10).fill("Green")];
  const result = engine.predict({ game: "Win Go 1Min", period: "P-2", history });
  assert.equal(result.status, "ESTIMATE_READY");
  assert.equal(result.candidates[0].outcome, "Red");
  assert.equal(result.candidates[0].observedFrequency, 66.7);
  assert.match(formatPredictionPost(result), /Experimental historical-frequency estimate/);
});

test("rejects unsupported game and missing period", () => {
  const engine = createPredictionEngine();
  assert.throws(() => engine.predict({ game: "Win Go 3Min", period: "P", history: [] }), /Only Win Go/);
  assert.throws(() => engine.predict({ game: "Win Go 30s", period: "", history: [] }), /period ID/);
});

test("keeps 30s and 1m schedules independent", async () => {
  const scheduled = [];
  const timers = {
    setInterval(fn, ms) { scheduled.push({ fn, ms }); return scheduled.length; },
    clearInterval() {}
  };
  const scheduler = createIndependentSchedulers({ runCycle: async game => game, timers });
  scheduler.start();
  assert.deepEqual(scheduler.intervals(), { "Win Go 30s": 30000, "Win Go 1Min": 60000 });
  assert.deepEqual(scheduled.map(x => x.ms), [30000, 60000]);
  scheduler.stop();
});
