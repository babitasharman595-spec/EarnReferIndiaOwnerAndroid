const GAMES = Object.freeze({
  "Win Go 30s": 30_000,
  "Win Go 1Min": 60_000
});

const MIN_HISTORY = 30;
const MAX_HISTORY = 200;

function normalizeOutcome(value) {
  const outcome = String(value ?? "").trim();
  if (!outcome || outcome.length > 40) throw new Error("Each history item needs a valid outcome");
  return outcome;
}

export function createPredictionEngine(options = {}) {
  const minHistory = Math.max(MIN_HISTORY, Number(options.minHistory ?? MIN_HISTORY));
  const windowSize = Math.min(MAX_HISTORY, Math.max(minHistory, Number(options.windowSize ?? MAX_HISTORY)));

  function predict({ game, period, history }) {
    if (!Object.hasOwn(GAMES, game)) throw new Error("Only Win Go 30s and Win Go 1Min are supported");
    if (!String(period ?? "").trim()) throw new Error("A current period ID is required");
    if (!Array.isArray(history)) throw new Error("History must be an array of declared outcomes");
    const outcomes = history.slice(-windowSize).map(normalizeOutcome);
    if (outcomes.length < minHistory) {
      return { status: "INSUFFICIENT_DATA", game, period, required: minHistory, available: outcomes.length };
    }

    const counts = new Map();
    for (const outcome of outcomes) counts.set(outcome, (counts.get(outcome) ?? 0) + 1);
    const ranked = [...counts.entries()]
      .map(([outcome, count]) => ({ outcome, count, probability: count / outcomes.length }))
      .sort((a, b) => b.probability - a.probability || a.outcome.localeCompare(b.outcome));

    return {
      status: "ESTIMATE_READY",
      game,
      period: String(period),
      sampleSize: outcomes.length,
      method: "rolling empirical frequency",
      candidates: ranked.slice(0, 3).map(x => ({
        outcome: x.outcome,
        observedFrequency: Number((x.probability * 100).toFixed(1))
      })),
      disclaimer: "Experimental historical-frequency estimate; not a guaranteed prediction."
    };
  }

  return { predict };
}

export function formatPredictionPost(prediction, options = {}) {
  if (prediction?.status !== "ESTIMATE_READY") throw new Error("Only a ready estimate can be formatted");
  const lines = [
    "🧪 WIN GO EXPERIMENTAL ESTIMATE",
    "Game: " + prediction.game,
    "Period: " + prediction.period,
    "Method: " + prediction.method,
    "History samples: " + prediction.sampleSize,
    "Historical frequency candidates:"
  ];
  for (const candidate of prediction.candidates) {
    lines.push("- " + candidate.outcome + ": " + candidate.observedFrequency + "%");
  }
  lines.push("", prediction.disclaimer, "Not betting advice.");
  const boardUrl = String(options.boardUrl ?? "").trim();
  if (boardUrl) {
    const parsed = new URL(boardUrl);
    if (parsed.protocol !== "https:") throw new Error("Board URL must use HTTPS");
    lines.push("", "Open our board: " + parsed.href);
  }
  return lines.join("\n");
}

export function createIndependentSchedulers({ runCycle, onStatus = () => {}, timers = globalThis }) {
  if (typeof runCycle !== "function") throw new Error("runCycle is required");
  const jobs = new Map();
  for (const [game, intervalMs] of Object.entries(GAMES)) {
    jobs.set(game, {
      intervalMs,
      timer: null,
      busy: false,
      async tick() {
        const job = jobs.get(game);
        if (job.busy) return;
        job.busy = true;
        try {
          const result = await runCycle(game);
          onStatus({ game, status: "CYCLE_COMPLETE", result });
        } catch (error) {
          onStatus({ game, status: "CYCLE_ERROR", error: String(error?.message ?? error) });
        } finally {
          job.busy = false;
        }
      }
    });
  }

  return {
    start() {
      for (const [game, job] of jobs) {
        if (job.timer) continue;
        job.timer = timers.setInterval(() => { void job.tick(); }, job.intervalMs);
        onStatus({ game, status: "SCHEDULER_STARTED", intervalMs: job.intervalMs });
      }
    },
    stop() {
      for (const [game, job] of jobs) {
        if (job.timer) timers.clearInterval(job.timer);
        job.timer = null;
        onStatus({ game, status: "SCHEDULER_STOPPED" });
      }
    },
    async tickNow(game) {
      const job = jobs.get(game);
      if (!job) throw new Error("Unsupported game");
      await job.tick();
    },
    intervals() {
      return Object.fromEntries([...jobs].map(([game, job]) => [game, job.intervalMs]));
    }
  };
}
