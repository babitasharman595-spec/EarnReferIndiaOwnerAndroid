# EarnReferIndia — Claude Cloud Consolidated Handover
**Prepared:** 05 December 2026 (IST)  
**Purpose:** Transfer a precise, evidence-based execution brief to Claude Cloud (or another authorized engineering agent).  
**Project:** EarnReferIndia / Earn & Refer  
**Existing repository:** `babitasharman595-spec/EarnReferIndiaOwnerAndroid`  
**Working branch:** `eri/owner-android-source-handoff-2026-12-04`  
**Review PR:** #3 — draft; not merged.

> This handover is a work specification and evidence register. It is not proof that every feature is implemented. Distinguish verified tool results, earlier dated audit findings, user-reported status, and unknowns. Re-check live state before making changes.

## 1. Executive status

- **Verified on 05 Dec:** Owner Android debug build workflow run `47508926716` succeeded. The build compiled, checked APK existence and metadata, generated SHA-256, and uploaded artifact `EarnReferIndia-Owner-0.2.3-debug-apk` (artifact ID `15927977335`). SHA-256: `99483c1382ed0846f61ca6a8e2bb7300ff73970f474176e939fc8209fb122f78`. This verifies a CI build artifact, not installation or live functionality.
- **Verified on 05 Dec:** Owner, Customer and Worker deployed panel URLs each returned HTTP 200 during source capture. The exact returned HTML snapshots and their inline JavaScript were committed to the working branch (see §3). HTTP 200 is not proof of successful login, role checks, database persistence, or correct business workflows.
- **Verified on 05 Dec:** GitHub draft PR #3 was updated to describe these snapshots and the Owner APK build. PR remains open/draft/unmerged; main branch was not changed.
- **User-reported:** The APK has been downloaded, but the Owner, Customer and Worker panels are not opening. This is the user's observed symptom; device logs, exact device/Android version, installation state and failing URL are not yet captured.
- **Historical audit evidence (01–03 Dec):** The three Vercel panel deployments were READY, but their deployed source trees each contained one file, `src/index.html`. The APK Downloads deployment had three APK files. Those earlier checks do not verify the current APK binaries or current live runtime.
- **Not verified:** Real-device install/open/login; Customer and Worker APK source/build; complete native apps; full referral-to-commission journey; production-safe RLS/role isolation; reminder delivery; live Telegram Owner alert workflow; FCM; complete AI feature implementation.

## 2. Authority, preservation and approval gates

Treat the user's Master Data Transfer and later approved decision register as governing requirements. Preserve the existing app, repo, Vercel projects, package identity, working screens, data and historical source archives. Do not rebuild from scratch.

The following are **not authorized** by this handover:
- Production deployment, domain/DNS changes, or Vercel Git auto-linking.
- Production database writes, schema migrations, RLS/policy/function changes, Storage bucket/policy changes, or bulk backfills.
- User suspension, rejection, deletion, restore, or modification of real customer/worker records.
- Secret/token rotation, credential resets, or exposing keys/passwords.
- Public Telegram/channel posts, changing the existing webhook, or switching the bot to long polling.
- Paid subscriptions, paid APIs, upgrades, purchases, public launch, or exceeding the approved trial capacity.
- Merging PR #3 to main.

Use read-only inspection first. Implement in isolated branch/preview with synthetic test accounts. Obtain explicit Owner approval before any gated action. Never request or print passwords, OTPs, service-role keys, bot tokens, webhook secrets, or private user data.

## 3. Source files and evidence locations

### 3.1 Current branch source snapshot (committed and read-back verified 05 Dec)
- `panels/owner/index.html` — captured Owner deployed HTML (17,620 characters).
- `panels/owner/app.mjs` — extracted inline Owner JavaScript (11,294 characters).
- `panels/customer/index.html` — captured Customer deployed HTML (11,873 characters).
- `panels/customer/app.js` — extracted inline Customer JavaScript (8,263 characters).
- `panels/worker/index.html` — captured Worker deployed HTML (8,549 characters).
- `panels/worker/app.js` — extracted inline Worker JavaScript (5,270 characters).
- `docs/PANEL_SOURCE_SNAPSHOT_2026-12-05.md` — source capture details.
- `docs/EARNREFERINDIA_MASTER_UPDATE_AND_DELIVERY_REGISTER_2026-12-05.md` — project governance and delivery register.
- Owner Android source, manifest, Gradle configuration, workflow and QA report are also in the branch.

The HTML files are exact response snapshots of the deployed pages at capture time. The extracted JS files are review copies and are **not wired as external scripts** in the HTML. Do not edit the snapshots in place as a substitute for a tested implementation. Keep them as immutable rollback/reference copies and work on new versioned files or a dedicated implementation branch.

### 3.2 Key existing evidence in Library
Search for and reconcile these dated artifacts before relying on them:
- `EarnReferIndia_Master_Verification_Report_2026-12-01.md` (and duplicate copy).
- `EarnReferIndia_Master_Data_Transfer_Updated_Review_2026-11-28.md`.
- `EarnReferIndia_PSI9_WORD_TO_WORD_RECHECK_2026-12-03.md`.
- `EarnReferIndia_PSI9_Final_Audit_Report_2026-12-03.md`.
- `EarnReferIndia_AI_Feature_Decision_Register_v1.6_2026-12-03.md`.
- `EarnReferIndia_Full_System_and_Upload_Report_2026-12-03.pdf`.
- Existing ZIP backups and source packs. Preserve every historical version; compare before replacing.

### 3.3 Links
- Repository: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid
- Draft PR #3: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/pull/3
- Owner panel: https://earnreferindia-owner-control-panel.vercel.app/
- Customer panel: https://earnreferindia-customer-portal.vercel.app/
- Worker panel: https://earnreferindia-worker-portal.vercel.app/
- APK downloads project: https://earnreferindia-apk-downloads.vercel.app/

## 4. Verified facts vs reported status vs unknowns

### Verified in the 05 Dec work session
1. Owner Android v0.2.3 debug APK CI workflow succeeded and uploaded the artifact identified in §1.
2. The three deployed panel URLs returned HTTP 200 during source capture.
3. Their HTML responses and inline JS were committed to the working branch; all eight related source/document paths were subsequently fetched from GitHub and their content presence confirmed.
4. PR #3 metadata showed open, draft, unmerged. Its mergeability metadata changed to true after the PR description update; this is not approval to merge.
5. No production deploy, production DB mutation, user deletion, secret change or public Telegram post was performed in that source-capture operation.

### User-reported
1. APK download has occurred.
2. Owner, Customer and Worker panels do not open for the user.
3. User expects all three panels to be checked together and wants the final complete source handover.

### Earlier audit findings (dated; must be refreshed)
1. 01 Dec audit reported Supabase ACTIVE_HEALTHY, 13 public tables, RLS enabled on all 13, and zero Edge Functions listed at that audit point. Seven tables were reported as having RLS but no policies in a later audit context: `agent_roles`, `bot_command_log`, `channel_automation_settings`, `channel_links`, `channel_network`, `system_reports`, and `channel_post_queue`. Recheck current state and exact table list; do not infer that RLS ON alone provides safe access.
2. Historical Supabase security review identified SECURITY DEFINER RPC exposure concerns and leaked-password protection disabled. Reassess current Auth settings and RPC grants.
3. 03 Dec PSI9 audit reported Channel Poster health HTTP 200 and Telegram API authentication, but webhook was not configured/matched to that service; main Bot Webhook health HTTP 503 with Telegram 400 caused by an invalid/too-long secret token. This is historical; recheck without exposing secret values and do not change webhook casually.
4. Five official EarnReferIndia channels are part of project scope. Exclude the user's personal “My Partner 30%” channel. Friend-owned channel requires its Owner/Admin authorization. Do not automate from sources/channels without permission.
5. Historical reports said three panels had READY deployments, but only one HTML file per panel deployment. READY is not functional QA.

### Unknown / not established
- Why the user's downloaded APK/panels do not open: package install conflict, launcher crash, WebView/network/SSL, wrong URL, redirect, JS error, authentication or device compatibility.
- Current contents and hash/signature of the three APKs on APK Downloads deployment.
- Complete authoritative original Customer/Worker Android source; do not fabricate and label as original.
- Current Supabase policies, grants, Auth triggers, RPC definitions, Storage, Edge Functions and current row-level role enforcement.
- Current production account records and email/Google OAuth configuration.
- Firebase project linkage for EarnReferIndia.
- Current live Telegram webhook/secret health and exact channel bot permissions.

## 5. Product rules and approved decisions

### Entry, identity and login
- Welcome screen, Login, Register, Google registration/sign-in, Later / Continue as Guest.
- Guest must not receive Owner or Worker privileges.
- Owner credential recovery is manual Owner-controlled reset; never display credentials.
- Worker sign-in must check authenticated identity, worker profile, role and approval status.
- Customer sign-in must check identity, customer profile and active status.
- Preserve the transferred registration rule: first 10 registrations require email and secure password; from registration 11 onward the required profile fields apply. Reconfirm exact authoritative wording from the Master Transfer before coding.
- Preserve invitation/referral attribution and the established sequence: invitation → registration → required profile/selfie if applicable → Owner review/approval → referral attribution. Do not make selfie mandatory unless the authoritative specification and privacy/storage readiness support it.

### Panel responsibilities
**Owner:** overview, Customer/Worker lists and search, approvals, roles, system health, audit trail, referral/commission oversight, AI Work Center, budget, reports, recovery controls. Owner may soft-delete only the selected Customer/Worker test record under approved policy; restore is Owner-only. Deleted records must disappear from normal lists/search/dashboard. Never test with real users.

**Customer:** registration/login, profile, unique referral link/code, referral status/history, permitted commission/benefit information, support, notices and account controls.

**Worker:** registration/login, pending/approved status, assigned work, referral/performance metrics, earnings/commission history, help, reminders and profile.

### Referral and commission
- Unique non-guessable referral code/link tied to the correct inviter.
- Preserve attribution across registration and approval.
- Prevent self-referral, duplicate attribution and referral-code tampering.
- Define pending/qualified/approved/rejected/paid states with timestamps and actor audit.
- Calculate commission server-side from Owner-approved rules; store immutable ledger entries.
- AI may audit/flag anomalies; no autonomous commission edit or payout.

### AI Decision Register v1.6 (03 Dec) — 01–20 approved YES
01 AI Work Center  
02 AI Daily Business Report  
03 AI Referral Growth Analytics  
04 AI Fraud & Duplicate Detection — flag only; human Owner review; no automatic suspend/delete/reject  
05 AI Customer Support Assistant  
06 AI Worker Help Assistant  
07 Automated Reminder Engine — retry and opt-out required  
08 Telegram Owner Alerts  
09 AI Multi-language Support  
10 AI Campaign & Content Assistant  
11 AI Referral Link & Code Assistant  
12 AI Commission Audit Assistant — no autonomous payout  
13 AI App Health & Error Assistant  
14 AI Staff Training & Knowledge Base  
15 AI Task Assignment & Follow-up  
16 AI Cost & Budget Dashboard  
17 AI Privacy & Security Watch  
18 AI User Feedback & Satisfaction Analysis  
19 AI Retention & Re-engagement Suggestions  
20 AI Forecast & Business Planning

These are feature/design approvals only, not permission to deploy, spend, alter production schema/policies, or allow autonomous high-impact decisions. Earlier approvals for AI Auto Learning & Improvement, App/Website Performance Monitor, Budget & Cost Control, Department/Staff Auto Assignment and IDs 70, 71, 72, 76, 77, 78, 79 are retained; original wording for those numbered items is unavailable, so do not invent it.

### Training and reminders
- One-week configurable training allocation per Customer/Worker; attendance, progress and completion history; content configurable by Owner.
- Training remains disabled until Owner enables/configures it and approves privacy/retention.
- Reminder engine must support retries, deduplication, quiet hours/timezone handling, delivery state and opt-out suppression. Never send after opt-out. Start with private test destinations.

### Telegram
- Telegram is intended for private Owner alerts and reporting/control.
- Keep existing webhook architecture intact until verified and a migration is approved.
- Do not run long polling with the same bot token while webhook is active.
- No public channel posts without exact content and destination approval. Never expose tokens/secrets.

## 6. Zero-budget operating limits
- Initial evaluation period: 3 months.
- Capacity ceiling: **5 Workers and 2,000 Customers**.
- No paid upgrades, paid AI APIs, purchases or public launch without explicit Owner approval.
- Enforce capacity at server-side registration/approval, not only UI. Provide a clear “capacity reached” state without data loss.
- Add cost monitoring and alert thresholds; do not silently upgrade plans.
- At the end of the trial, review actual usage, error rates, support burden and cost before proposing a scale-up.

## 7. Pending coding/configuration work

1. Diagnose and repair the opening failure for all three panels and Owner APK. Capture Android/device/browser diagnostics; test HTTPS origins, redirect chains, WebView version, JS console, network/SSL, launcher activity, package ID and API availability.
2. Preserve the current HTML snapshots. Create structured, maintainable panel source and shared modules only after documenting current behavior. Extracted JS files are not yet linked.
3. Implement a consistent shared auth/session layer and role guards. Server-side policies must enforce roles; front-end route hiding is not security.
4. Reconcile Supabase schema and migration history; inspect every table, RLS policy, grant, RPC, trigger, Auth provider, Storage bucket/policy and Edge Function read-only. Produce a proposed least-privilege matrix and SQL diff for Owner review before writes.
5. Implement invitation, registration, profile completion, Owner approval, referral attribution and status transitions.
6. Implement server-side commission rules and auditable immutable ledger; no AI payout.
7. Implement reminder preferences, retry/backoff, opt-out, deduplication and private test delivery.
8. Implement AI 01–20 in phases, with feature flags, human review for high-impact decisions, usage caps and privacy controls.
9. Implement Telegram private Owner alert flow while preserving existing webhook; verify health and channel permissions read-only first.
10. Design private media/selfie storage only if required; least-privilege signed access, size/type limits, retention/deletion policy and Owner approval before bucket/policy writes.
11. Verify FCM only after identifying the correct EarnReferIndia Firebase project; do not assume a similarly named project is correct.
12. Build separate Owner, Customer and Worker Android packages from reconciled sources. Verify package IDs, version codes, signing, minSdk/targetSdk, permissions and download artifact hashes.
13. Create a single reproducible release/handover bundle containing all source, config templates (no secrets), migrations proposed/applied with approval records, build workflows, tests, checksums, deployment references and operator docs.

## 8. Supabase/RLS and role-check requirements

Build a role matrix for `owner`, `customer`, `worker`, and unauthenticated `guest`. For every table and RPC:
- Default deny; grant only necessary SELECT/INSERT/UPDATE/DELETE/EXECUTE.
- Owner permissions must be explicit and auditable.
- Customer can access only their own profile and authorized referral/commission records.
- Worker can access only their own profile, assigned tasks and authorized referral/earnings records.
- Guest can access only explicitly public, non-sensitive data.
- Validate ownership and role on the server using trusted JWT claims and database relationships; never trust a client-supplied role, user ID or approval flag.
- Ensure all SECURITY DEFINER functions have fixed safe search_path, narrow grants, validated caller identity and no unintended anon/public execute.
- Review views, storage objects, realtime subscriptions, Edge Functions and service-role use for bypasses.
- Test cross-account reads/writes with two synthetic accounts per role.
- Audit every privileged mutation and preserve actor, timestamp, target, reason and before/after state where appropriate.
- RLS enabled without applicable policies can block legitimate app flows; permissive policies can expose data. Review exact policy semantics, not just the RLS toggle.

Do not run production SQL or policy writes until the Owner approves a reviewed diff and rollback plan.

## 9. Test plan and acceptance criteria

Use synthetic test data only. Record build ID, app version, device/OS/WebView, test account role, timestamp, expected result, actual result, evidence and pass/fail.

| ID | Test | Acceptance criteria |
|---|---|---|
| T01 | Install/launch each APK | Installs cleanly; launcher opens correct panel; no crash |
| T02 | Open each web portal | HTTPS page loads; no redirect loop, SSL bypass or blank screen |
| T03 | Welcome/Login/Register | All controls navigate correctly; validation and error messages work |
| T04 | Google sign-in | Correct OAuth client/redirect; role/profile created once; cancel/retry safe |
| T05 | Guest | Public-only access; Owner/Worker routes and APIs denied |
| T06 | Owner login/reset | Owner role verified server-side; manual reset flow secure; no credential exposure |
| T07 | Customer login | Only active Customer profile is admitted; own data only |
| T08 | Worker login | Pending Worker blocked from privileged tasks; approved Worker admitted |
| T09 | Cross-role isolation | Customer cannot read Worker/Owner data; Worker cannot read another Worker or Customer private data |
| T10 | Capacity | 5 Worker and 2,000 Customer caps enforced server-side; no paid plan activation |
| T11 | Invitation/referral | Correct inviter attribution survives registration and approval; tampering/self-referral blocked |
| T12 | Duplicate/fraud | Flags generated for review; no automatic rejection/suspension/deletion |
| T13 | Commission | Server-side calculation matches approved test cases; immutable audit ledger; no automatic payout |
| T14 | Reminder | Retry works; duplicate messages suppressed; opt-out and quiet hours respected |
| T15 | Telegram | Private Owner test alert reaches correct destination; no public post; webhook preserved |
| T16 | Soft-delete/restore | Test record only; disappears from normal views; Owner-only restore works; unrelated records unchanged |
| T17 | Training | Disabled by default; no collection/scheduling until Owner enables it |
| T18 | AI access/privacy | Assistant sees only role-authorized context; high-impact actions require Owner |
| T19 | Security | RLS negative tests, RPC grants, Storage access, token leakage and session expiry checks pass |
| T20 | Recovery/release | Backup/rollback verified; source and APK hashes match release manifest; reproducible build documented |

**Release acceptance:** all critical tests T01–T10 and T19 pass; referral/commission T11–T13 pass before financial pilot; reminders/Telegram T14–T15 pass before automation; T16 uses test accounts only; T17 remains disabled until approved; all three APKs install/open; no critical/high unresolved security issue; Owner signs off before production release.

## 10. Exact execution order

**Phase 0 — Freeze and inventory (read-only):** snapshot current deployments, repo branches, artifacts, Supabase metadata, Telegram webhook state, APK hashes and existing backups. Record timestamps. No writes.

**Phase 1 — Reproduce panel opening bug:** test current production URLs and current APKs on a controlled Android device/browser; collect logs/screenshots/network diagnostics with secrets redacted. Reproduce before changing code.

**Phase 2 — Repair in preview:** smallest scoped fix to WebView/URL/navigation/auth startup or portal JS; keep production unchanged. Regression-test all three panels.

**Phase 3 — Source reconciliation:** compare recovered snapshots against historical ZIPs, deployment files and existing repo; identify authoritative version and dependencies. Build a clean source layout without deleting snapshots.

**Phase 4 — Auth and role security:** prepare role matrix; inspect Supabase Auth/RLS/RPC/Storage; propose changes; Owner approves; apply only to isolated preview/test project first.

**Phase 5 — Referral/approval/commission:** implement complete invitation-to-ledger workflow with synthetic accounts; test idempotency, attribution and audit.

**Phase 6 — Reminders and Telegram:** implement retry/opt-out and private Owner alerts; preserve webhook and public posting OFF.

**Phase 7 — AI 01–20:** phase by phase behind feature flags; test permissions, costs, logs, human review and safe fallbacks. Keep training module inactive until separate enablement/privacy approval.

**Phase 8 — Android:** build three distinct APKs; verify manifests/package IDs, signatures, hashes, installation, launch, login and deep links. Do not call a web wrapper a native full-feature app.

**Phase 9 — Joint acceptance:** run T01–T20 across Owner, Customer and Worker; repeat critical cases after fixes; attach evidence and known limitations.

**Phase 10 — Handover and approval:** deliver full source/config templates/test reports/checksums and a release candidate. Obtain explicit Owner approval before merge, production deploy, DB changes, paid services or public launch.

## 11. Evidence required from Claude Cloud

For each task, provide:
1. Exact file paths changed and a concise diff summary.
2. Branch/commit SHA and PR link; never push to main unless separately authorized.
3. Build command/workflow ID, result and artifact ID.
4. APK package ID, version/versionCode, signing certificate fingerprint and SHA-256.
5. Test matrix with device/OS, role, test data identifier (synthetic only), expected/actual result and log/screenshot references.
6. Supabase read-only inventory: table, RLS status, policy definitions, grants, RPC security, triggers, Auth providers, Storage and Edge Functions. Redact all secrets and personal data.
7. For every proposed DB/security change: SQL diff, threat rationale, rollback, test plan and explicit approval record.
8. For Vercel: project/deployment ID, preview URL, source commit and exact file tree; do not deploy production without approval.
9. For Telegram: health/webhook status, destination and private test evidence; never include token/secret values.
10. Final manifest listing every delivered file, byte size and SHA-256.

## 12. Final status report template

Use this exact structure at each milestone:

**EarnReferIndia — Execution Report**
- Date/time (IST):
- Agent/tool:
- Branch and commit:
- Scope attempted:
- Verified completed (with evidence IDs):
- User-reported observations (not independently verified):
- Tests passed:
- Tests failed / blocked:
- Owner Panel status:
- Customer Panel status:
- Worker Panel status:
- Supabase/Auth/RLS status:
- Referral/approval/commission status:
- Reminders/Telegram status:
- AI features status (01–20 individually or grouped with evidence):
- Android APK status (three separate rows: build/install/open/login/hash):
- Security/privacy review:
- Zero-budget/capacity compliance (5 Workers / 2,000 Customers):
- Files changed/delivered:
- Production changes: **NONE unless separately approved and evidenced**
- Paid services: **NONE unless separately approved**
- Remaining work and exact next step:
- Risks/limitations:
- Owner approvals required:
- Overall status: GREEN / AMBER / RED with a one-sentence reason.

## 13. Non-negotiable final instruction

Work on the existing EarnReferIndia system. Preserve every known-good source and approval. Do not infer that a deployment is functional because it says READY, or that an APK is usable because CI produced a file. Do not invent missing Customer/Worker native code. Do not claim a test passed without evidence. Keep production, secrets, real user records, public Telegram posting, paid services and irreversible actions protected behind explicit Owner approval.
