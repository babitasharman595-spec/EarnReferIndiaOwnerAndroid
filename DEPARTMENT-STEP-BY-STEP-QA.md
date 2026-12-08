# EarnReferIndia Department-by-Department Verification Plan

## Verification rules
Run each department in order. Mark a check only after the named test is performed against the deployed environment. A source compile is not proof of live integration. Keep production data unchanged during smoke tests; use test accounts and test channels.

## Current automated evidence
- Java shared modules compile on GitHub Actions: PASS.
- Dependency-free policy smoke tests: PASS.
- Workflow run: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/actions/runs/47273419273
- Working branch: `telegram-multi-bot-hub-2026-12-04`
- Pull request: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/pull/2
- Pull request remains open and unmerged. Main branch has not been changed.

## Department 1 — AI Core
Source:
- `ai-core/src/main/java/in/earnreferindia/ai/AIProvider.java`
- `AIWorkItem.java`
- `AIWorkCoordinator.java`
- `AIFeatureRegistry.java`
- `AIBackupManager.java`
- `AIBackupScheduler.java`

Checks:
- [x] Java compilation.
- [x] Registry contains all 20 approved AI feature names.
- [x] Smoke test checks fraud flagging policy includes Owner review.
- [ ] Implement a real server-side AIProvider using the approved model gateway.
- [ ] Verify API key is server-only and never shipped in Android APK.
- [ ] Verify AI task audit events persist to the production audit store.
- [ ] Run a sample support task and a sample daily report using test data.
- [ ] Run and restore a source backup; verify SHA-256 manifest.

## Department 2 — Owner Panel
Source:
- `panel-core/src/main/java/in/earnreferindia/panels/PanelAccessPolicy.java`
- `OwnerPanelService.java`

Checks:
- [x] Java compilation.
- [x] Smoke test confirms Owner-only customer deletion permission.
- [ ] Connect to the existing authenticated Owner identity and database.
- [ ] Verify Owner dashboard, channel controls, approvals, reports, and audit log.
- [ ] Test customer deletion with a disposable test record and confirm it disappears from all normal lists/searches.
- [ ] Test worker deletion with a disposable test record and confirm unrelated records remain untouched.
- [ ] Verify every destructive action writes an immutable audit entry.

## Department 3 — Worker Panel
Source:
- `panel-core/src/main/java/in/earnreferindia/panels/WorkerPanelService.java`

Checks:
- [x] Java compilation.
- [x] Smoke test confirms Worker can update assigned-task action but cannot delete a customer.
- [ ] Connect to existing Worker authentication and task database.
- [ ] Verify worker sees only their own assigned tasks and profile.
- [ ] Verify status update, reminders, retry limits, and opt-out.
- [ ] Verify one worker cannot read or update another worker's tasks.

## Department 4 — Customer Panel
Source:
- `panel-core/src/main/java/in/earnreferindia/panels/CustomerPanelService.java`

Checks:
- [x] Java compilation.
- [ ] Connect to existing Customer authentication, referral data, and support store.
- [ ] Verify referral link/code and referral summary for a test account.
- [ ] Verify support request, multi-language responses, and reminder opt-out.
- [ ] Verify one customer cannot access another customer's profile or referral data.

## Department 5 — Telegram Channels and Bots
Source:
- `integrations/telegram/java/TelegramBotClient.java`
- `TelegramWebhookGuard.java`
- `ChannelRoutingPolicy.java`
- `integrations/telegram/channels.json`
- `scripts/telegram-hub/index.mjs`

Known destinations listed in the registry:
- Official: `@Earn_Refer_India`
- Updates: `@EarnReferIndiaUpdates`
- Offers: `@EarnReferIndiaOffers63`
- Workers: `@EarnReferIndiaWorkers`
- Customers: `@EarnReferIndiaCustomers36`
- Older Customers: `@EarnReferIndiaCustomers`
- Additional channel: `@ONLINETIPSANDT`

Checks:
- [x] Java compilation.
- [x] Smoke test confirms webhook secret validation and category routing.
- [x] Unknown category does not broadcast.
- [ ] Confirm actual Telegram chat ID and bot membership for each destination.
- [ ] Confirm posting rights separately for each bot and channel.
- [ ] Configure real Telegram-issued tokens in Vercel secret storage.
- [ ] Verify webhook update delivery, duplicate suppression, retries, and durable queue.
- [ ] Send one Owner-approved test post per channel and confirm correct channel.
- [ ] Verify acknowledgement target under load; do not promise every long AI job finishes within 30 seconds.
- [ ] Keep auto-post and broadcast disabled until all permission and delivery tests pass.

## Department 6 — Registration and Account Security
Checks:
- [ ] Locate and verify the existing registration source and database schema.
- [ ] Verify OTP/email/phone verification and rate limiting.
- [ ] Verify secure password hashing, session expiry, and account recovery.
- [ ] Verify role assignment is server-controlled; users cannot self-assign Owner.
- [ ] Verify deletion, reactivation, and duplicate-account handling.

## Department 7 — Reports and Commission Audit
Checks:
- [ ] Verify source of truth for referrals, commissions, payments, and reversals.
- [ ] Reconcile sample referral and commission totals against ledger entries.
- [ ] Verify report filters, date ranges, and timezone handling.
- [ ] Verify AI recommendations are advisory and cannot edit commission balances.
- [ ] Verify export access is role-restricted and audit logged.

## Department 8 — Project Handoff and Backup
Checks:
- [x] Source backup manager compiles.
- [ ] Run backup on a controlled test directory.
- [ ] Verify secrets, keystores, local properties, build outputs, and runtime state are excluded.
- [ ] Restore backup to a clean temporary directory.
- [ ] Verify SHA-256 manifest and file count.
- [ ] Store a second backup in an independently controlled storage location.

## Department 9 — Android APK Build and Release
Current repository observation: the working branch currently contains shared Java integration modules, not the full Android Gradle application tree.

Checks:
- [ ] Recover/verify the full existing Android project source and Gradle wrapper.
- [ ] Verify application IDs, package names, signing configuration, and min/target SDK.
- [ ] Build Owner APK.
- [ ] Build Worker APK.
- [ ] Build Customer APK.
- [ ] Run install, login, navigation, network, and regression tests on Android devices.
- [ ] Verify APK checksums and signed release artifacts.
- [ ] Upload only verified APKs to the downloads project.

## Vercel project deployment observations
The following latest deployments were returned as READY. READY means Vercel completed a deployment; it does not prove the application is functionally integrated. Several latest deployments are Preview (target is null), not Production.

| Department | Project | Latest deployment | Target |
|---|---|---|---|
| Owner Panel | `earnreferindia-owner-control-panel` | READY | Preview |
| Telegram Poster | `earnrefer-channel-poster` | READY | Preview |
| Project Handoff | `earnreferindia-project-handoff` | READY | Production |
| Customer Portal | `earnreferindia-customer-portal` | READY | Preview |
| Bot Webhook | `earnreferindia-bot-webhook` | READY | Production |
| APK Downloads | `earnreferindia-apk-downloads` | READY | Production |
| Registration | `earnreferindia-register` | READY | Production |
| Worker Portal | `earnreferindia-worker-portal` | READY | Preview |
| Reports | `earnreferindia-report` | READY | Production |

## Final release gates
- [ ] All department tests pass.
- [ ] Existing production data is backed up and restore-tested.
- [ ] All required Telegram destinations pass permission and test-post checks.
- [ ] All Vercel project roots and Git source connections are verified.
- [ ] Owner, Worker, and Customer applications pass end-to-end tests.
- [ ] All three signed APKs are built and install-tested.
- [ ] Owner approves production promotion.
