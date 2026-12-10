# EarnReferIndia — Unified Integration Register
**Date:** 2026-12-10  
**Branch:** eri/final-integrated-project-2026-12-10  
**Purpose:** Single index for current work, source branches, known gaps, test gates and future additions.

## 1. Current repository baseline
Main SHA inspected at project start: 853ccbf07baf5b12abaacbe16b7abf96cce12216. Existing project history includes merged Owner Android source handoff and Telegram hub foundations. Current work is split across open PRs/branches and must be reconciled before integration; no claim is made that all branches are already combined.

## 2. Existing workstreams to reconcile
| Workstream | Existing PR / branch | Integration treatment |
|---|---|---|
| AI Core models and Java module | PR #12, eri/ai-core-request-response-task-2026-12-10 | Reconcile module and tests; fix runtime enable/disable defect before use |
| AI Core build tests | PR #5, eri/ai-core-build-tests-2026-12-09 | Compare with #12; avoid duplicate module/build configuration |
| AI Staff workspace | PR #6, eri/ai-staff-workspace-2026-12-09 | Integrate registry/manifest after role and provider boundaries reviewed |
| Owner delete/restore UI | PR #15, feat/owner-customer-worker-delete-restore-ui-2026-12-10 | Integrate only after RPC contracts and deleted-profile propagation tests |
| Deleted-profile portal guards | PR #10, fix/soft-delete-portal-guards-2026-12-09 | Preserve; test Customer/Worker guards and all list/search surfaces |
| Telegram steps 5–8 | PR #7, eri/steps-5-8-pin-referral-security-2026-12-09 | Reconcile with merged Telegram hub and webhook; no public send |
| Telegram Step 5 controls | PR #9, telegram-step-five-controls | Check overlap with #7; preserve webhook and owner-only controls |
| Company device/AI operations design | PR #11, eri/company-device-ai-ops-design-2026-12-09 | Design reference only; device enrollment and paid MDM remain out of scope |
| Project status evidence | PR #14, reports/verified-project-status-2026-12-10 | Retain as dated evidence, do not treat report as implementation |

PR branches are separate proposals. Their code must be compared and merged in a controlled order; do not assume they share one parent or are conflict-free.

## 3. Critical known implementation gap
AI feature registration currently marks all features default-disabled. The coordinator's enable operation must update an explicit runtime enabled-state set; execution must consult that state while still enforcing role allow-lists and Owner approval. Add tests for default-off, Owner enable, Owner disable, unauthorized settings change, role denial, approval denial, and fraud flag-only. Do not wire live provider execution until trusted backend identity and server-side provider configuration are available.

## 4. Baseline status — evidence categories
**Previously verified in repository/CI records:** shared Java compilation and debug APK build workflows have passed on earlier commits; an APK artifact ZIP contained Owner, Customer and Worker debug APKs with matching SHA-256 manifest.

**Not thereby verified:** installation on a physical device, successful authenticated login, end-to-end backend persistence, role isolation against real authenticated sessions, deleted-record disappearance from every UI, production notification delivery, live AI provider operation, or production readiness.

## 5. Required integration order
1. Preserve main and all historical branches; integrate only in this final integration branch.
2. Inventory full tree and identify source-of-truth versions for every module.
3. Reconcile existing PR branches one at a time; resolve duplicate/overlapping files before combining.
4. Stabilize shared contracts: identity, roles, errors, API DTOs, audit, feature state, referral and commission ledger.
5. Integrate Owner, Customer and Worker panel source against those contracts.
6. Integrate Telegram and notification adapters with disabled-by-default sending.
7. Integrate cloud adapters only after read-only schema/configuration review and required Owner authorization.
8. Run unit, contract, integration, security and build tests.
9. Build all three debug APKs; verify package IDs and checksums; install and test on an authorized device.
10. Produce one release-readiness report and request Owner approval before merge to main or production deployment.

## 6. Acceptance gates
- [ ] One canonical source tree; no duplicate/conflicting module definitions.
- [ ] Java/Gradle build and all module tests pass.
- [ ] Owner/Customer/Worker role matrix passes.
- [ ] Owner scoped soft-delete/restore passes; deleted rows absent from all ordinary views.
- [ ] Referral and commission ledger tests pass with synthetic data.
- [ ] Reminder retry/opt-out tests pass.
- [ ] AI runtime enable/disable and approval tests pass.
- [ ] Fraud remains flag-only.
- [ ] Telegram routing/webhook tests pass; sending remains disabled until approved.
- [ ] No secrets in repository or APK.
- [ ] Three APKs build, checksums verify, device installation and login are tested.
- [ ] Cloud/production changes remain gated by explicit Owner approval.

## Part-time online Worker commission and incentive model — proposed
The user supplied a proposed flexible online work model for Workers:
- Voluntary flexible schedule of approximately 2–3 hours/day using a mobile phone.
- No fixed monthly salary; earnings depend on verified completed work and target achievement.
- Up to ₹100 base earning for a completed, valid 2-hour target/slot.
- Up to ₹200 base earning for a completed, valid 3-hour target/slot.
- Additional incentive may be awarded for verified results above target or quality performance.
- No separate paid training salary; provide a 15–20 minute first-day guide and ready-to-use templates.
- Presence/online time alone is not payable; only defined valid work and targets qualify.
- Eligibility, task definition, quality criteria, caps, dispute/review process and payout cycle must be disclosed before work starts.

Implementation constraints:
- Treat all amounts as proposed "up to" amounts, not guaranteed wages or income.
- Define measurable, non-manipulable task and quality criteria before enabling the model.
- Show the worker the task, target, applicable maximum amount, incentive rules and payout cycle before acceptance.
- Keep a transparent per-task ledger and audit trail; no automatic deduction or unexplained forfeiture.
- Provide a way to query or dispute a rejected/invalid task.
- No real payout, payment gateway or money movement during the current test phase. Actual payout activation requires separate explicit Owner approval and applicable legal/compliance review.
- Ensure promotional copy does not imply guaranteed earnings, guaranteed job placement or effortless income.

## 7. Daily Positive Skill Movement — approved product direction
The daily Telegram skill campaign is now part of the integrated product baseline. Core message: “AI से नौकरी का डरना नहीं, हुनर की नई उड़ान। खुद सीखो, बनाओ, कमाओ और दूसरों को सिखाओ।” Implement as one practical beginner skill per day with a 10–20 minute activity and voluntary teach-back. Use a consistent branded image card with a daily rotating accessible background palette; Telegram text itself cannot reliably use arbitrary font colours across clients. Default schedule is 08:00 Asia/Kolkata, configurable by Owner. Preview/edit/skip/pause and explicit Owner activation are required. No guaranteed income claims, forced messaging or paid-tool pressure. Full specification: `FINAL_PROJECT/DAILY_POSITIVE_SKILL_MOVEMENT.md`. Live sending remains disabled until destination verification and Owner approval.

## 8. AI Operations Monitor — newly added required workstream
Purpose: make the AI robot report verified project progress and blockers instead of appearing silent.
- Collect only authenticated, permitted operational events from the Owner workspace, CI/build pipeline, backend task coordinator, and Telegram webhook adapter.
- Store a timestamped, append-only task/event record with source, panel, task ID, status, error category, retry count, and correlation ID. Never store bot tokens, passwords, OTPs, raw authorization headers, or unnecessary personal data.
- Provide explicit states: NOT_CONNECTED, BLOCKED_CONFIGURATION, QUEUED, RUNNING, NEEDS_OWNER_APPROVAL, FAILED, SUCCEEDED, and STALE. A green/success state requires an actual successful test or provider response, not merely a configured UI.
- Owner dashboard must show last successful check, last event time, stale integrations, open blockers, recent failures, and the next actionable step.
- Daily report should summarize completed work, pending work, failures, and Owner decisions needed. Telegram delivery is an adapter and remains disabled until destination and webhook are verified and Owner explicitly enables it; do not disturb the existing five connected channels or Miss Rosie.
- Add health checks for AI Core -> AIWorkCoordinator -> authenticated backend -> configured provider -> response/audit -> Owner Panel; add a separate Telegram webhook/route health check.
- Test event ordering, duplicate event idempotency, retry/backoff, stale detection, role isolation, Owner-only configuration, audit retention, and safe failure when provider/configuration is absent.
- No fabricated progress, no automatic merge/deploy, no customer/worker deletion or suspension, no public Telegram sends, and no secret values in reports.
- Acceptance gate: a synthetic failed task must appear as FAILED with a useful reason; a disconnected provider must show BLOCKED_CONFIGURATION; a real successful preview request must be required before SUCCEEDED is shown.

## 9. Pending additions queue
New ideas are recorded here first and do not interrupt the committed integration sequence: Personal AI Teacher, configurable 15-day worker training, expanded AI specialist agents, company-device workflows, and further reporting/automation. Previously approved requirements remain in the master project register; implementation is staged by dependency and safety.
