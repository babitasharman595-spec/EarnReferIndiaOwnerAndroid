const GAME_PERIODS = Object.freeze({ "Win Go 30s": 30, "Win Go 1Min": 60 });

export function normalizeDeclaredResult({ game, period, number, declaredAt, source = "screenshot" }) {
  if (!Object.hasOwn(GAME_PERIODS, game)) throw new Error("Unsupported Win Go game");
  const id = String(period ?? "").trim();
  if (!/^\\d{10,30}$/.test(id)) throw new Error("Invalid period ID");
  const n = Number(number);
  if (!Number.isInteger(n) || n < 0 || n > 9) throw new Error("Win Go number must be an integer from 0 to 9");
  const timestamp = Date.parse(declaredAt);
  if (!Number.isFinite(timestamp)) throw new Error("A valid declaredAt timestamp is required");
  return {
    game,
    period: id,
    number: n,
    bigSmall: n >= 5 ? "BIG" : "SMALL",
    declaredAt: new Date(timestamp).toISOString(),
    source
  };
}

export function sortDeclaredHistory(records) {
  if (!Array.isArray(records)) throw new Error("History must be an array");
  const seen = new Set();
  return records.map(record => {
    const normalized = normalizeDeclaredResult(record);
    const key = normalized.game + ":" + normalized.period;
    if (seen.has(key)) throw new Error("Duplicate period in declared history");
    seen.add(key);
    return normalized;
  }).sort((a, b) => a.period.localeCompare(b.period));
}
