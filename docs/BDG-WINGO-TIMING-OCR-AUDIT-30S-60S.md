# BDG 30-second / 1-minute timing and result-audit work item

**Status:** DESIGN + IMPLEMENTATION GATE RECORDED; no live source connection or Telegram delivery is claimed.
**Branch:** `audit/bdg-30s-60s-timing-ocr`
**Scope:** a neutral timing, visible-period capture, OCR review, and result-audit utility for the separately tracked BDG work item. This document does not add game recommendations, betting instructions, or guaranteed outcome forecasts.

## Required separation

- Keep this work item separate from AI Guruji.
- Do not change production deployment, database schema/RLS, Telegram webhook, channel configuration, or existing customer/worker data.
- Do not reuse AI Guruji Telegram identities or credentials.
- Do not enable public or automatic posting. Any Telegram test must be private, authorized, and owner-approved.

## Two independent clocks

| Engine | Interval | Required observation |
|---|---:|---|
| Short cycle | 30 seconds | source-visible period identifier and capture timestamp |
| Long cycle | 60 seconds | source-visible period identifier and capture timestamp |

The interval is a scheduling boundary only. The period identifier must be read from the authoritative source display/API and must never be fabricated by incrementing a guessed format.

## Processing sequence

1. Record device wall-clock time and monotonic elapsed time at each capture.
2. Capture the visible source panel as a separate evidence artifact.
3. OCR only the visible period identifier and displayed result fields.
4. Store raw OCR text, confidence, capture timestamp, source timestamp (if displayed), and image hash.
5. Require two consistent reads before accepting a period identifier. If reads disagree, mark the sample **REVIEW_REQUIRED**.
6. Compare the observed period identifier with the source's own next/previous identifier only when the source exposes that relation. Never infer a missing identifier.
7. Match a displayed result to its observed period identifier; reject stale, duplicated, incomplete, or out-of-order samples.
8. Produce a local audit record. Do not publish automatically.

## Timing rules

- Schedule checks against monotonic elapsed time; use wall-clock time only for human-readable audit timestamps.
- Recalculate the next boundary after each observation; do not chain repeated fixed delays that accumulate drift.
- Record actual capture time and measured lateness. Never claim exact-second delivery unless a measured test proves it.
- If the app is backgrounded, device sleeps, network drops, or the source page is stale, mark the interval **MISSED** rather than silently catching up.
- Keep 30-second and 60-second state machines independent.

## OCR acceptance

- Preserve the original screenshot and its SHA-256 hash.
- Store OCR engine/version and per-field confidence.
- Low-confidence or ambiguous period IDs require manual review.
- OCR output is an observation, not an authoritative result. Confirm displayed results against the source's official result record before marking verified.
- Never replace a missing value with a prediction or generated value.

## Test checklist

- [ ] 30-second boundary calculation across minute rollover.
- [ ] 60-second boundary calculation across hour rollover.
- [ ] Device clock adjustment does not corrupt monotonic elapsed-time measurement.
- [ ] Delayed capture is recorded with measured lateness.
- [ ] Duplicate screenshot is detected by hash.
- [ ] Conflicting OCR period IDs are routed to manual review.
- [ ] Missing/unclear OCR fields remain null and are not guessed.
- [ ] Stale and out-of-order result samples are rejected.
- [ ] 30-second and 60-second records cannot overwrite one another.
- [ ] App background/sleep/network-loss cases are marked missed.
- [ ] No Telegram post occurs in draft-only mode.
- [ ] Private Telegram delivery, if later authorized, is verified by returned message ID and read-back.

## Current verification boundary

The accessible EarnReferIndia Android repository contains Telegram integration source, but its current tracked file tree does not contain a BDG/WinGo timing, OCR, or result-capture module. The separate AI Guruji repository also does not contain that BDG module. Therefore this branch records the exact safe implementation contract; it does not claim a running engine, connected source feed, live OCR, prediction service, or Telegram post.

## Next implementation gate

Implement only after the authoritative source's period-ID format and permitted result endpoint are documented and checked. Keep source parsing read-only. Run the checklist against recorded test captures first; do not connect production or publish until separately approved.
