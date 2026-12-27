/**
 * Neutral interval scheduler for source-observation audits.
 * Uses caller-supplied monotonic milliseconds; never invents source Period IDs.
 * No prediction or wagering logic is included.
 */
export const INTERVALS_MS = Object.freeze({
  short: 30_000,
  long: 60_000,
});

export function nextBoundaryMs(monotonicNowMs, intervalMs) {
  assertFiniteNonNegative(monotonicNowMs, "monotonicNowMs");
  assertPositive(intervalMs, "intervalMs");
  return (Math.floor(monotonicNowMs / intervalMs) + 1) * intervalMs;
}

export function createObservation({
  cycle,
  monotonicCapturedMs,
  wallClockCapturedIso,
  periodId,
  rawOcrText = "",
  confidence = null,
  imageSha256 = null,
}) {
  if (!(cycle in INTERVALS_MS)) throw new TypeError("cycle must be short or long");
  assertFiniteNonNegative(monotonicCapturedMs, "monotonicCapturedMs");
  if (!isValidIsoDate(wallClockCapturedIso)) {
    throw new TypeError("wallClockCapturedIso must be a valid ISO timestamp");
  }
  const normalizedPeriodId = typeof periodId === "string" ? periodId.trim() : "";
  if (!normalizedPeriodId) throw new TypeError("periodId must be observed from the source");
  if (confidence !== null && (!Number.isFinite(confidence) || confidence < 0 || confidence > 1)) {
    throw new RangeError("confidence must be null or between 0 and 1");
  }
  if (imageSha256 !== null && !/^[a-f0-9]{64}$/i.test(imageSha256)) {
    throw new TypeError("imageSha256 must be a 64-character SHA-256 hex digest");
  }
  return Object.freeze({
    cycle,
    intervalMs: INTERVALS_MS[cycle],
    monotonicCapturedMs,
    wallClockCapturedIso,
    periodId: normalizedPeriodId,
    rawOcrText: String(rawOcrText),
    confidence,
    imageSha256: imageSha256?.toLowerCase() ?? null,
    verificationStatus: confidence === null || confidence < 0.9 ? "REVIEW_REQUIRED" : "OBSERVED_UNVERIFIED",
  });
}

export function comparePeriodReads(first, second) {
  const a = typeof first === "string" ? first.trim() : "";
  const b = typeof second === "string" ? second.trim() : "";
  if (!a || !b) return "REVIEW_REQUIRED";
  return a === b ? "CONSISTENT_NEEDS_SOURCE_CONFIRMATION" : "REVIEW_REQUIRED";
}

/**
 * Creates an in-memory duplicate detector. A true return means the hash was
 * already seen in this detector's lifetime; persistence is the caller's job.
 */
export function createCaptureDeduplicator() {
  const seen = new Set();
  return Object.freeze({
    remember(imageSha256) {
      if (typeof imageSha256 !== "string" || !/^[a-f0-9]{64}$/i.test(imageSha256)) {
        throw new TypeError("imageSha256 must be a 64-character SHA-256 hex digest");
      }
      const normalized = imageSha256.toLowerCase();
      if (seen.has(normalized)) return true;
      seen.add(normalized);
      return false;
    },
    get size() {
      return seen.size;
    },
  });
}

/** A displayed result is associated only when its source Period ID matches. */
export function matchResultToPeriod(observedPeriodId, resultPeriodId) {
  const observed = typeof observedPeriodId === "string" ? observedPeriodId.trim() : "";
  const result = typeof resultPeriodId === "string" ? resultPeriodId.trim() : "";
  if (!observed || !result) return "REVIEW_REQUIRED";
  return observed === result ? "MATCHED_PERIOD_ID" : "REVIEW_REQUIRED";
}

export function classifyCapture({ dueMonotonicMs, capturedMonotonicMs, maxLatenessMs = 1_500 }) {
  assertFiniteNonNegative(dueMonotonicMs, "dueMonotonicMs");
  assertFiniteNonNegative(capturedMonotonicMs, "capturedMonotonicMs");
  assertFiniteNonNegative(maxLatenessMs, "maxLatenessMs");
  const latenessMs = Math.max(0, capturedMonotonicMs - dueMonotonicMs);
  return Object.freeze({
    status: capturedMonotonicMs < dueMonotonicMs
      ? "EARLY"
      : latenessMs > maxLatenessMs ? "LATE" : "CAPTURED",
    latenessMs,
  });
}

function assertFiniteNonNegative(value, name) {
  if (!Number.isFinite(value) || value < 0) throw new RangeError(name + " must be finite and non-negative");
}
function assertPositive(value, name) {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(name + " must be finite and positive");
}
function isValidIsoDate(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) && /^\\d{4}-\\d\\d-\\d\\dT/.test(value);
}
