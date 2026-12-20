const ALLOWED_GAMES = new Set(["Win Go 30s", "Win Go 1Min"]);

function normalizeRecord(record) {
  if (!record || typeof record !== "object") throw new Error("Each source must return a result record");
  const game = String(record.game ?? "").trim();
  const period = String(record.period ?? "").trim();
  const number = Number(record.number);
  const sourceId = String(record.sourceId ?? "").trim();
  const declaredAt = String(record.declaredAt ?? "").trim();
  if (!ALLOWED_GAMES.has(game)) throw new Error("Unsupported game");
  if (!period || period.length > 80) throw new Error("Invalid period ID");
  if (!Number.isInteger(number) || number < 0 || number > 9) throw new Error("Result number must be 0 to 9");
  if (!sourceId || sourceId.length > 120) throw new Error("A stable sourceId is required");
  if (!declaredAt || Number.isNaN(Date.parse(declaredAt))) throw new Error("Invalid declaredAt timestamp");
  return { game, period, number, sourceId, declaredAt: new Date(declaredAt).toISOString() };
}

/**
 * Verifies a declared result across three independent adapters.
 * This is result validation only; it does not generate betting predictions.
 */
export async function verifyThreeSourceResult({ providers, game, period }) {
  if (!Array.isArray(providers) || providers.length !== 3 || providers.some(p => typeof p !== "function")) {
    throw new Error("Exactly three independent result providers are required");
  }
  const records = (await Promise.all(providers.map(provider => provider({ game, period })))).map(normalizeRecord);
  const sourceIds = new Set(records.map(record => record.sourceId));
  if (sourceIds.size !== 3) return { status: "REJECTED", reason: "SOURCE_NOT_INDEPENDENT", records };
  if (records.some(record => record.game !== game || record.period !== String(period))) {
    return { status: "REJECTED", reason: "GAME_OR_PERIOD_MISMATCH", records };
  }
  const values = new Set(records.map(record => record.number));
  if (values.size !== 1) return { status: "CONFLICT", reason: "RESULT_DISAGREEMENT", records };
  const number = records[0].number;
  return {
    status: "VERIFIED",
    game,
    period: String(period),
    number,
    bigSmall: number >= 5 ? "BIG" : "SMALL",
    verifiedBy: [...sourceIds],
    declaredAt: records.map(record => record.declaredAt)
  };
}
