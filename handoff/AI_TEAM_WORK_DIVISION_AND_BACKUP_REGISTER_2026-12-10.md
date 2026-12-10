# EarnReferIndia — AI Team Work Division & Backup Register
Date: 2026-12-10
Repository: babitasharman595-spec/EarnReferIndiaOwnerAndroid
Baseline: `main` snapshot preserved at `backup/pre-final-source-2026-12-10`

## 1. Team ownership and non-overlap

### Gemini — Customer Panel (only these paths)
Assigned branch: `handoff/gemini-customer-panel-2026-12-10`
Owned files:
- `panels/customer/index.html`
- `panels/customer/app.js`

Work sequence:
1. Read the existing Customer panel and preserve its current Supabase project, publishable key usage, table names, role checks, referral logic and existing UI.
2. Implement the approved entry journey: Welcome → Login / Register → Google sign-in → Later / Continue as Guest. Guest must never receive privileged Owner/Worker access. If the existing backend/schema does not support a step, document the exact missing API/schema dependency; do not invent a table or silently weaken auth.
3. Verify Customer profile binding to authenticated user and role.
4. Add deleted-profile exclusion consistently to Customer lists, search results, dashboard counts and detail views where the current schema supports `deleted_at`. Do not hard-delete data.
5. Add/update tests using the repository's existing test setup only; do not add a new framework/dependency without approval.
6. Commit only the two owned files and their directly related tests/docs on the assigned branch. Open a PR; do not merge or deploy.

Acceptance:
- Existing login still works.
- Registration and Google sign-in are connected to real supported auth flows, not fake buttons.
- Guest is limited and cannot enter privileged routes.
- Deleted customer profiles are absent from normal lists/search/counts.
- No secret, service-role key, production data or unrelated file changes.
- Provide changed-file list, tests run, test output, known blockers and PR URL.

### Claude — Telegram bridge (only these paths)
Assigned branch: `handoff/claude-telegram-integration-2026-12-10`
Owned files:
- `telegram-bridge/README.md`
- `telegram-bridge/api/telegram-relay.js`
- `telegram-bridge/test/telegram-relay.test.js`
- `telegram-bridge/package.json`
- `telegram-bridge/.env.example`
- `telegram-bridge/scripts/set-webhook.js` (only if present; if absent, propose/add only with test coverage)

Work sequence:
1. Audit current webhook handler and tests before editing.
2. Add durable idempotency/replay protection and safe retry behavior; do not rely on process memory for durable delivery state.
3. Verify webhook secret validation, payload size, allowlisted chat routing, bot-loop prevention, rate limits and failure handling.
4. Keep all tokens, webhook secrets and real chat IDs in server-side environment storage; .env.example contains placeholders only.
5. Provide a controlled test plan for five channels: verify bot membership/admin/post permission per channel and send only Owner-approved test messages. Do not send any live/public broadcast.
6. Add unit tests for duplicate update, retry, unauthorized chat, invalid secret, Telegram API failure and partial delivery.
7. Commit only owned paths on the assigned branch and open a PR; do not merge, deploy, register a production webhook or enable auto-post.

Acceptance:
- Unit tests pass.
- No secrets or guessed chat IDs.
- Durable duplicate protection and bounded retries are demonstrated.
- Health endpoint reports configuration presence only, never secret values.
- Include exact test output, changed-file list, outstanding Telegram permissions and PR URL.

### ChatGPT / Java Integration Team — Worker, Owner, AI safety, Android and integration QA
Assigned branch: `work/chatgpt-java-integration-qa-2026-12-10`
Owned source areas:
- `panels/worker/index.html`, `panels/worker/app.js`
- `panels/owner/index.html`, `panels/owner/app.mjs`
- `ai-core/src/main/java/in/earnreferindia/ai/AIWorkCoordinator.java`
- `ai-core/src/main/java/in/earnreferindia/ai/AIWorkItem.java`
- `ai-core/src/main/java/in/earnreferindia/ai/AIProvider.java`
- `ai-core/src/main/java/in/earnreferindia/ai/AIFeatureRegistry.java`
- `panel-core/src/main/java/in/earnreferindia/panels/WorkerPanelService.java`
- `panel-core/src/main/java/in/earnreferindia/panels/OwnerPanelService.java`
- `panel-core/src/main/java/in/earnreferindia/panels/PanelAccessPolicy.java`
- `integration-tests/src/test/java/in/earnreferindia/IntegrationSmokeTest.java`
- Android build/source: `app/build.gradle`, `app/src/main/AndroidManifest.xml`, `app/src/main/java/in/earnreferindia/owner/MainActivity.java`, `settings.gradle`, `build.gradle`, `.github/workflows/build-apk.yml`, `.github/workflows/java-integration-compile.yml`
- QA/reporting: `DEPARTMENT-STEP-BY-STEP-QA.md`, `reports/`

Work sequence:
1. Worker: preserve existing auth; verify Worker role/profile link, assigned-only records, own profile, leads, commissions, reminders, retry and opt-out. Apply soft-delete filtering to worker lists/search/counts. Never allow Worker to delete Customers.
2. Owner: verify app_metadata + profiles Owner checks; audit all Owner operations. Add/verify soft-delete for Customer/Worker only with scoped IDs, Owner-only authorization, confirmation and immutable audit log. Verify deleted rows disappear from lists, searches and counts; preserve unrelated rows.
3. AI approvals: replace in-memory feature-only approval with durable, request-scoped, authenticated-user/action-bound approval and audit record. Identity must come from server-verified session, not client-supplied owner ID. Add cross-user isolation and restart-persistence tests. Keep live provider execution disabled until these tests pass.
4. AI safety: retain 20 approved feature registrations; fraud remains flag-only with human Owner decision; reminders support retry/opt-out; training/LMS remains inactive pending Owner configuration and privacy/retention approval. Do not add real provider keys to source.
5. Java/Android: run Java 17 / Gradle build; verify all three product flavors/package IDs; run Java integration smoke tests and APK package/checksum verification. Current successful workflow outputs are Debug APKs only. Do not call them production release builds.
6. QA: reconcile checklist against real tests; attach logs/results and mark only passed tests green. Do not test destructive behavior against real customer/worker records.
7. Open PR from assigned branch after tests; no merge to main, production deploy, secret change or paid service activation without Owner approval.

Acceptance:
- Worker and Owner role boundaries verified.
- Deleted records hidden across lists/search/counts with unrelated records unchanged in disposable test fixtures.
- AI approvals durable, request-scoped and isolated across users.
- Java compile/smoke tests and all three debug APK builds pass.
- Release signing/device installation remain explicitly pending until approved signing material and test devices are available.

## 2. Shared integration contract
- Gemini and Claude must work only in their assigned branch and owned files.
- No one edits another team's owned files without a handoff and explicit coordination.
- Every agent returns: branch name, commit SHA, changed paths, tests run, exact pass/fail output, known gaps, PR URL.
- PRs target this backup snapshot branch for integration review first; do not target or merge into `main` directly.
- No production deploy, schema migration, RLS/policy change, destructive data action, live Telegram broadcast, paid provider, signing-key handling or secret rotation without explicit Owner approval.
- Do not copy production data or secrets into prompts, source, PRs or logs.

## 3. Backup custody and status
- GitHub source snapshot branch created from `main`: `backup/pre-final-source-2026-12-10`.
- Team work branches created from that snapshot:
  - `handoff/gemini-customer-panel-2026-12-10`
  - `handoff/claude-telegram-integration-2026-12-10`
  - `work/chatgpt-java-integration-qa-2026-12-10`
- The source snapshot is preserved in GitHub and remains separate from `main`.
- Independent downloadable source ZIP/offsite copy is NOT yet verified. Do not report a complete multi-location backup until a ZIP has been exported, SHA-256 checked, and copied to a separately controlled storage location.
- Existing GitHub Actions APK artifacts are debug artifacts and expire; they are not a substitute for source backup.
- Backup validation still required: export full source from snapshot branch, exclude secrets/local credentials/build caches, calculate SHA-256, inspect archive, restore into a clean directory, compare file count and hashes, and store an independent second copy.

## 4. Work status at handoff
- Java Integration Compile and Smoke Test: latest inspected run succeeded.
- Build EarnReferIndia Panel APKs: latest inspected run succeeded; Debug APK artifact only.
- Customer live registration/Google/guest flow: not yet verified.
- Worker OTP/live journey: not yet verified; previous inspection observed `otp_disabled`.
- Telegram actual webhook registration, channel membership and delivery: not yet verified.
- AI live provider and secure durable approvals: not yet verified.
- PR #10 soft-delete count issue and PR #12 in-memory AI approval issue remain review blockers until code fixes and tests are demonstrated.

## 5. Ready-to-send task instructions
### Gemini instruction
"Work only on branch handoff/gemini-customer-panel-2026-12-10. Own only panels/customer/index.html and panels/customer/app.js plus directly related tests. Implement and test the approved Customer Welcome/Login/Register/Google sign-in/Guest flow using existing auth/schema; enforce role-safe Guest access; filter soft-deleted Customer rows from lists/search/counts. Preserve current project behavior and secrets. Do not edit Worker, Owner, AI, Telegram, Java, Gradle or main branch. Do not deploy. Open a PR and return branch, commit, changed files, tests/output, blockers and PR URL."

### Claude instruction
"Work only on branch handoff/claude-telegram-integration-2026-12-10. Own only telegram-bridge/README.md, api/telegram-relay.js, test/telegram-relay.test.js, package.json, .env.example and a webhook script only if needed. Audit and harden durable idempotency, bounded retries, webhook verification, allowlisted routing and test coverage. Never expose or invent tokens/chat IDs. Do not broadcast, register production webhook, enable auto-post, deploy or merge. Open a PR and return branch, commit, changed files, tests/output, permissions still needed, blockers and PR URL."

### ChatGPT/Java team instruction
"Work only on work/chatgpt-java-integration-qa-2026-12-10. Own Worker and Owner panel fixes, Java AI approval/security fixes, integration tests, Android Gradle/build workflow and QA evidence as listed in the team assignment report. Fix soft-delete filtering in Worker and Owner views/counts; make AI approvals durable and request/user/action scoped; preserve fraud human-review and training-disabled rules. Run Java compile/smoke and all three debug APK workflows. Keep changes off main, do not deploy, do not alter live secrets or production data. Return a verified change log and PR for review."
