import test from "node:test";
import assert from "node:assert/strict";
import {
  INTERVALS_MS,
  nextBoundaryMs,
  createObservation,
  comparePeriodReads,
  classifyCapture,
  createCaptureDeduplicator,
  matchResultToPeriod,
} from "./interval-clock.mjs";

test("keeps 30-second and 60-second cycles independent", () => {
  assert.equal(INTERVALS_MS.short, 30_000);
  assert.equal(INTERVALS_MS.long, 60_000);
  assert.equal(nextBoundaryMs(29_999, INTERVALS_MS.short), 30_000);
  assert.equal(nextBoundaryMs(59_999, INTERVALS_MS.long), 60_000);
});

test("calculates the next boundary after a rollover without chained-delay drift", () => {
  assert.equal(nextBoundaryMs(60_001, INTERVALS_MS.short), 90_000);
  assert.equal(nextBoundaryMs(3_599_999, INTERVALS_MS.long), 3_600_000);
});

test("does not invent a Period ID and preserves an observed ID as text", () => {
  assert.throws(() => createObservation({
    cycle: "short", monotonicCapturedMs: 30_000,
    wallClockCapturedIso: "2026-12-27T11:00:30.000Z", periodId: "",
  }), /periodId must be observed/);
  const item = createObservation({
    cycle: "long", monotonicCapturedMs: 60_100,
    wallClockCapturedIso: "2026-12-27T11:01:00.100Z",
    periodId: "000123", confidence: 0.98,
  });
  assert.equal(item.periodId, "000123");
  assert.equal(item.verificationStatus, "OBSERVED_UNVERIFIED");
});

test("ambiguous or conflicting OCR reads require manual review", () => {
  assert.equal(comparePeriodReads("P-101", "P-101"), "CONSISTENT_NEEDS_SOURCE_CONFIRMATION");
  assert.equal(comparePeriodReads("P-101", "P-102"), "REVIEW_REQUIRED");
  assert.equal(comparePeriodReads("", "P-101"), "REVIEW_REQUIRED");
});

test("records early, on-time, and late capture without claiming exact timing", () => {
  assert.deepEqual(classifyCapture({ dueMonotonicMs: 30_000, capturedMonotonicMs: 29_990 }), {
    status: "EARLY", latenessMs: 0,
  });
  assert.deepEqual(classifyCapture({ dueMonotonicMs: 30_000, capturedMonotonicMs: 30_400 }), {
    status: "CAPTURED", latenessMs: 400,
  });
  assert.deepEqual(classifyCapture({ dueMonotonicMs: 30_000, capturedMonotonicMs: 32_000 }), {
    status: "LATE", latenessMs: 2_000,
  });
});

test("validates screenshot hash and confidence bounds", () => {
  assert.throws(() => createObservation({
    cycle: "short", monotonicCapturedMs: 1,
    wallClockCapturedIso: "2026-12-27T11:00:00.000Z", periodId: "X",
    imageSha256: "bad",
  }), /SHA-256/);
  assert.throws(() => createObservation({
    cycle: "short", monotonicCapturedMs: 1,
    wallClockCapturedIso: "2026-12-27T11:00:00.000Z", periodId: "X",
    confidence: 1.1,
  }), /confidence/);
});

test("detects duplicate screenshot hashes within one audit session", () => {
  const dedupe = createCaptureDeduplicator();
  const hash = "a".repeat(64);
  assert.equal(dedupe.remember(hash), false);
  assert.equal(dedupe.remember(hash.toUpperCase()), true);
  assert.equal(dedupe.size, 1);
  assert.throws(() => dedupe.remember("not-a-hash"), /SHA-256/);
});

test("matches a result only to the exact observed source Period ID", () => {
  assert.equal(matchResultToPeriod("000123", "000123"), "MATCHED_PERIOD_ID");
  assert.equal(matchResultToPeriod("000123", "123"), "REVIEW_REQUIRED");
  assert.equal(matchResultToPeriod("", "000123"), "REVIEW_REQUIRED");
});
