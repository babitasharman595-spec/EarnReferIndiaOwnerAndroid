import { createPredictionEngine, createIndependentSchedulers, formatPredictionPost } from "./prediction-engine.mjs";

const CHANNEL_BY_GAME = Object.freeze({
  "Win Go 30s": "@Earn_Refer_India",
  "Win Go 1Min": "@EarnReferIndiaOffers63"
});

export function createPredictionPipeline(options = {}) {
  const engine = options.engine ?? createPredictionEngine();
  const historyProvider = options.historyProvider;
  const periodProvider = options.periodProvider;
  const sendTelegram = options.sendTelegramMessage;
  const store = options.store ?? createPredictionMemoryStore();
  const autoPost = options.autoPost === true;
  const boardUrl = options.boardUrl ?? process.env.BDG_BOARD_URL ?? "";
  if (typeof historyProvider !== "function" || typeof periodProvider !== "function") {
    throw new Error("Verified historyProvider and periodProvider are required");
  }
  if (autoPost && typeof sendTelegram !== "function") throw new Error("Telegram sender is required when prediction auto-post is enabled");

  async function runCycle(game) {
    const [period, records] = await Promise.all([periodProvider(game), historyProvider(game)]);
    if (!Array.isArray(records)) throw new Error("History provider must return declared result records");
    const history = records.map(record => {
      if (!record || !record.period || !record.declaredAt || !record.result) {
        throw new Error("History records must contain period, declaredAt, and result");
      }
      return String(record.result);
    });
    const prediction = engine.predict({ game, period, history });
    if (prediction.status !== "ESTIMATE_READY") return prediction;

    const key = game + ":" + period;
    if (await store.hasSeen(key)) return { status: "DUPLICATE", game, period };
    const message = formatPredictionPost(prediction, { boardUrl });
    if (!autoPost) return { status: "DRAFT_ONLY", prediction, message, channel: CHANNEL_BY_GAME[game] };

    const delivery = await sendTelegram(CHANNEL_BY_GAME[game], message);
    if (!delivery?.ok || delivery.messageId == null) throw new Error("Telegram prediction delivery failed");
    await store.markSeen(key, { messageId: delivery.messageId, postedAt: new Date().toISOString() });
    return { status: "POSTED", game, period, channel: CHANNEL_BY_GAME[game], messageId: delivery.messageId };
  }

  const scheduler = createIndependentSchedulers({
    runCycle,
    onStatus: options.onStatus,
    timers: options.timers
  });
  return { runCycle, scheduler };
}

export function createPredictionMemoryStore() {
  const records = new Map();
  return {
    async hasSeen(key) { return records.has(key); },
    async markSeen(key, value = true) { records.set(key, value); },
    async get(key) { return records.get(key); }
  };
}

export function createPredictionEvaluator() {
  const pending = new Map();
  return {
    recordPrediction(prediction) {
      if (prediction?.status !== "ESTIMATE_READY") throw new Error("Only ready estimates can be evaluated");
      pending.set(prediction.game + ":" + prediction.period, prediction);
    },
    evaluateResult({ game, period, result }) {
      const key = game + ":" + period;
      const prediction = pending.get(key);
      if (!prediction) return { status: "NO_MATCHING_PREDICTION", game, period };
      pending.delete(key);
      const hit = prediction.candidates.some(candidate => candidate.outcome === String(result));
      return { status: "EVALUATED", game, period, actualResult: String(result), hit, topCandidateHit: prediction.candidates[0]?.outcome === String(result) };
    }
  };
}
