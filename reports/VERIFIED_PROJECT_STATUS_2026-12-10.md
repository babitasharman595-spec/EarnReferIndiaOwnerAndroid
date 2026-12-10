# EarnReferIndia — Verified Project Status & Consolidation Report
Date: 2026-12-10 (IST)

## 1. Scope and decision
This is an evidence-based read-only audit and consolidation plan. It does not claim full project completion. Existing source is preserved. No merge to main, production deployment, live database mutation, secret change, device enrollment, paid service activation, or Telegram broadcast was performed.

**Release decision: NOT READY for public/production launch.** Continue with controlled five-person pilot preparation after source and integration blockers are addressed.

## 2. Project boundaries
- EarnReferIndia is the business/work platform.
- The user's personal Dating App remains a separate app, database, accounts, permissions, and deployment. Prior requested EarnReferIndia-site ON/OFF toggle is only a controlled entry point; it must not merge the Dating App's private data or backend.
- Dating App observations are not a source of job leads. No scraping, importing, profiling, or reusing dating conversations/photos/emotions for recruitment. AI may help discover public job/opportunity listings on social platforms within their terms, and people may opt in independently to receive work information.
- Preserve current application and prior approvals; do not rebuild from scratch.

## 3. Current GitHub evidence
- Repository: `babitasharman595-spec/EarnReferIndiaOwnerAndroid`
- Default branch: `main`
- Main HEAD observed: `853ccbf07baf5b12abaacbe16b7abf96cce12216`
- Repository access: connected with admin/push permission.
- A separate source backup branch exists: `backup/pre-final-source-2026-12-10`. This is a GitHub branch snapshot, not an independently verified offsite ZIP backup.
- Main includes Owner Android WebView shell, Owner/Customer/Worker panel snapshots, integration maps, Telegram bridge, Gradle workflows.
- Current panel snapshots and review JS files are not necessarily the original full source projects; extracted JS copies are review copies and not wired as external scripts. Do not mistake snapshots for fully editable application source.

## 4. Verified automated build evidence
- Owner APK workflow run `48526544630` on commit `521864db8d8e2a4dd3150bd035030bfb6aff5731`: SUCCESS. Owner debug APK built, package ID checked, checksum generated, artifact uploaded.
- Three-panel debug APK workflow and Java integration compile/smoke test on PR #12 commit `7f5694a9e84ba76f06bb6dda17ebbc9d0d360018`: SUCCESS. Workflow builds Owner, Customer and Worker debug variants and checks package IDs/checksums.
- PR #12 adds AI core DTO/approval foundation and compiles it. It explicitly does not wire these DTOs to a live AI provider or panel runtime; approval state is not a durable backend approval record.
- Debug build success is not physical-device install, live login, production signing, or release acceptance. No device install/launch/login test was verified.

## 5. Open implementation work and pull requests
- PR #10: Customer/Worker deleted-profile guards. Draft. Count/dashboard/search paths and full authenticated role-isolation tests still need review; do not assume every count excludes soft-deleted records.
- PR #12: AI core request/response/task models and approval policy. Draft. In-memory approval state is insufficient for durable, user/action-scoped approval.
- PR #14: this evidence/status report. Draft.
- PR #15: Owner soft-delete/restore UI. Draft. Source says it calls existing Owner-guarded RPCs and asks for confirmation; CI and full end-to-end test remain required.
- Review all open PRs individually and compare against current main before merging. No blind merge.

## 6. Vercel and Supabase audit
- Vercel connected team `EarnReferIndia` is on Hobby plan; current Git deployment context returned no linked projects. Earlier project records showed Owner, Customer and Worker deployments as READY, but READY alone is not login or business-flow acceptance. Reconfirm each project's Git repo, branch, root directory, environment, preview commit and alias before changing anything.
- Supabase has an active healthy project `EarnReferIndia` (ref `ravksityhiteskvmwqmf`, region `ap-northeast-1`) and a separate inactive project (ref `ghrisabxlrirgobyqtdq`). Use the active project as the candidate system of record only after confirming it against current app configuration; do not assume the inactive project is safe to delete.
- No schema, RLS, Auth, user data, Edge Function, or production settings were changed in this audit.
- Earlier security observations (leaked-password protection, SECURITY DEFINER RPC grants, permissive/no-policy RLS issues) must be rechecked against the active project before release; no changes are authorized by this report.

## 7. Telegram / Facebook / social connectors
- No direct Telegram connector tool was available in this ChatGPT tool session. GitHub source contains Telegram relay, Java Bot API client, webhook guard, channel routing policy, and a multi-bot hub design.
- Telegram channel registry lists multiple public handles but marks destinations unverified. Confirm actual numeric chat IDs, bot identity, membership/admin rights, webhook secret, webhook delivery, retries, duplicate suppression, and durable queue before enabling live delivery.
- Telegram auto-post/broadcast must remain OFF by default; only Owner-approved test messages to a verified test destination. Never put bot tokens or webhook secrets in APKs, browser code, Git, or reports.
- Facebook/social discovery should use permitted public sources and platform-approved access. No mass scraping, unsolicited DMs, or importing private profiles/conversations. Record public opportunity URL, business verification, location, terms, and human confirmation before matching workers.

## 8. AI and integration architecture decision
Use one controlled backend gateway, not many independent client-side secrets or direct point-to-point integrations:
1. Owner / Customer / Worker panels and Android wrappers authenticate to the existing backend.
2. Backend verifies identity, role, record ownership, consent and feature approval.
3. AI gateway runs provider calls server-side; tasks have persistent IDs, state, audit entries, bounded retries and cost limits.
4. Telegram dispatcher receives only approved notification jobs and routes by verified purpose-specific channel.
5. Durable database/queue is the source of truth; offline device queues sync later with idempotency keys.
6. Each connector has health heartbeat, last-success time, error state, owner pause/resume, and audit history.
7. Shared Java modules are service/client boundaries, not proof of a live integration. Do not ship bot tokens, AI keys, service-role keys, Owner JWTs or signing keys in Android APKs.

Owner approval must be durable, authenticated, user/action-scoped and audited. AI fraud/duplicate detection remains flag-only; no automatic suspend/delete/reject. Training/LMS remains inactive until Owner configuration and privacy/retention approval. Reminders need retry limits, quiet hours and opt-out.

## 9. Phone/device and worker pilot
- Begin with up to five test Workers; 15 company-owned second-hand phones remain a later controlled pool, not a reason to enroll or remotely control private phones.
- Company devices: company-managed work profile/storage, approved company accounts/apps, minimal permissions, clear custody/repair/return records. No covert camera, microphone, screen, keystroke, personal gallery or message surveillance.
- Personal phones: optional lightweight app/AI helper only; no company control over private phone contents. User explicitly selects each photo/file before upload.
- Protect battery/device health: avoid continuous GPS/camera/microphone polling, background wake loops, screen recording and unnecessary sync; use Android OS battery controls, scheduled sync, compressed user-selected evidence and local encrypted pending queue.
- Flexible availability (2/4/8/16-hour patterns) and task start/pause/checkpoint/complete. App-open time or YouTube watch time is not proof of work.
- Training example: up to two hours of curated video, short knowledge check, practical demonstration and human quality review. Count demonstrated learning, not watch duration alone.
- Local work matching: verify employer demand, rate, materials, travel/transport, delivery point, safety, quality criteria and payment terms before offering a task or group contract. Never promise earnings before confirmation.

## 10. Dating App and social discovery
- Keep Dating App separate from EarnReferIndia, with its own database, user records, app build and support channel.
- If the separate Dating App is surfaced from the EarnReferIndia website, use a distinct ON/OFF entry control only; the toggle does not authorize shared databases or account access.
- Do not treat dating users as recruitment prospects. AI can research public job posts/business demand and present opportunities on a separate opt-in page. Users choose whether to register for work.
- Never scrape dating-site messages, photos, profiles or private behavioral data, and never infer job intent from loneliness, emotional vulnerability, relationship status or financial distress.

## 11. Finalization sequence (single source of truth)
1. Preserve source and export a second independent ZIP backup; verify archive integrity and SHA-256.
2. Reconcile all feature branches/PRs against main; identify duplicate/conflicting files and missing full Customer/Worker source.
3. Resolve CI and code review findings; keep changes in isolated branches.
4. Verify Vercel project-to-repository/root-directory mapping and preview deployments without production alias changes.
5. Confirm Supabase project mapping, Auth, RLS, RPC grants and backups with read-only review; use disposable test fixtures for writes.
6. Complete Customer, Worker, Owner role/login/deletion/referral/task flows with approved test accounts.
7. Complete Telegram webhook/bot/channel test with one Owner-approved test destination; then test retry/idempotency and alerts.
8. Wire server-side AI provider and persistent task/approval/audit store; test all enabled features in non-production.
9. Test Android APK installation/navigation/login on an authorized device; then prepare signed release builds only after signing approval.
10. Run the five-person pilot; measure verified work outcomes, quality, costs, travel saved, task completion and user feedback.
11. Deliver two clean handover copies: customer handover package and separate Owner working/continuation package, excluding secrets and private user data.
12. Collect acceptance evidence and request explicit Owner approval before any production release.

## 12. Release acceptance gates
NOT READY until all are evidenced:
- Correct full source and independent backup/restore.
- Vercel source/root/environment mapping verified.
- Customer/Worker/Owner authenticated journeys and cross-role denial tested.
- Soft-delete/restore propagates to every normal list, search, count, dashboard and approval view; unrelated records unchanged.
- Supabase RLS/Auth/RPC security review passes.
- Telegram test delivery, webhook, permission, retry, idempotency and audit checks pass.
- AI provider is server-side; persistent approvals and logs; role-scoped data; cost controls; human approval gates.
- Signed APKs install and pass real-device tests.
- Five-person pilot results and operating cost are reviewed.
- Rollback and owner-approved handover are ready.

## 13. Evidence links
- Main branch: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/tree/main
- Owner APK build run: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/actions/runs/48526544630
- AI core / three-panel debug build PR #12: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/pull/12
- Customer/Worker deleted-profile guards PR #10: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/pull/10
- Owner soft-delete/restore UI PR #15: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/pull/15
- Status report PR #14: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/pull/14
- Pilot A Preview: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/blob/eri/pilot-a-workflow-preview-2026-12-10/previews/pilot-a/index.html

## Reporting rule
Green = passed a real test with evidence. Yellow = source/config exists but live test is pending. Red = confirmed failure/blocker. A code file, branch, CI compile, deployment READY state, or planned task is never enough by itself to mark a feature complete.


## 14. CI recheck — 2026-12-10 (follow-up)
- The report-update commit `e43549fc60c261968df52b5a7cb872208162778e` now has both associated pull-request workflow runs completed successfully:
  - Java Integration Compile and Smoke Test — run `48528754756`, conclusion: success.
  - Build EarnReferIndia Panel APKs — run `48528754888`, conclusion: success.
- The APK workflow completed all listed steps, including Owner/Customer/Worker APK build, package ID/checksum verification, and artifact upload.
- GitHub Actions artifact `EarnReferIndia-Panel-APKs-0.2.4-debug` is present and not expired at audit time (32,187 bytes).
- This proves successful debug APK generation and artifact upload for that workflow run. It does not prove physical-device installation, production signing, live authentication, panel permissions, or end-to-end business workflows.
- No merge to main, production deployment, database/auth/RLS mutation, secret change, or Telegram broadcast was performed.


## 15. Follow-up source and backend review — 2026-12-10
- Rechecked the current open PRs for deleted-profile guards (#10), AI core models (#12), and Owner delete/restore controls (#15).
- CI is green on each reviewed PR:
  - PR #10 commit `ebd6afc4e51039f9e8989fe0ec0235049e67a805`: Java integration compile/smoke and three-panel APK workflow both succeeded.
  - PR #12 commit `7f5694a9e84ba76f06bb6dda17ebbc9d0d360018`: Java integration compile/smoke and three-panel APK workflow both succeeded.
  - PR #15 commit `cbea7feaeb26aafd9d44b35f86b20ac4916231a4`: Java integration compile/smoke and three-panel APK workflow both succeeded.
- Source review confirms PR #10 adds deleted-profile rejection to Customer/Worker session boot and filters deleted Customer/Worker rows from the affected worker lists/counts. Its small diff does not establish that every dashboard, search, approval, or other portal path is covered.
- Source review confirms PR #15 adds Owner delete/restore controls and a Deleted Records view, calling the existing RPCs. Customer/Worker primary keys are `bigint`, matching the UI's numeric ID conversion and RPC argument type.
- Read-only inspection of the active Supabase project `ravksityhiteskvmwqmf` confirms both RPCs check for a non-null authenticated user and `app_metadata.role = 'owner'`; anonymous execution is denied. The functions are SECURITY DEFINER and executable by authenticated sessions, so the explicit Owner claim check is a critical security boundary and must remain covered by role-negative tests. No SQL or user records were changed.
- PR #12 remains model/build foundation only; it does not connect the live AI provider or durable approval/task runtime.
- All three PRs remain unmerged. Green CI is compile/build evidence only; real role-matrix, delete/restore propagation, physical-device and live authenticated tests remain release gates.
