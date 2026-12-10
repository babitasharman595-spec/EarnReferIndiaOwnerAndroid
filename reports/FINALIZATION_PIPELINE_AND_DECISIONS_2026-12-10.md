# EarnReferIndia — Finalization Pipeline & Decisions
Date: 2026-12-10

## Source backup
- A source snapshot branch was created from the current `main` branch:
  `backup/pre-final-source-2026-12-10`
- This preserves the exact main-branch source state at the time the branch was created.
- No source files on `main` were changed by creating this backup branch.
- This is a GitHub-side source snapshot, not an independent offsite ZIP backup. A second independent copy still needs to be exported and verified.

## Project identity and safety decisions
- Preserve the existing working app; do not rebuild from scratch.
- Keep EarnReferIndia separate from the user's personal Dating App.
- Do not delete production records, rotate secrets, change security policies, spend money, or deploy to production without explicit approval.
- Fraud/duplicate AI is flag-only; human Owner review is mandatory.
- AI training stays disabled until Owner configuration and privacy/retention approval.
- Reminder engine must support retry and opt-out.
- Owner approval must be authenticated, user/action-scoped, durable, and audited before AI execution.
- Debug APK success is not release APK/device/live-flow acceptance.

## Finalization pipeline — execution order
1. **Source preservation:** keep this backup branch; export a second independent ZIP and verify archive integrity.
2. **Review existing work:** inspect PRs #5–#12 and #14 individually; do not merge blindly. Fix review findings and rerun CI.
3. **Customer Panel:** verify welcome/login/register/Google sign-in/guest behavior as approved; test authenticated session, role restrictions, referral journey, deleted-record filtering in lists/search/dashboard/counts.
4. **Worker Panel:** verify login/OTP (currently observed otp_disabled), profile, assigned work, status updates, permissions, and notifications.
5. **Owner Panel:** verify manual Owner credential reset, access controls, customer/worker management, soft-delete behavior, audit trail, and no unrelated-record impact.
6. **Telegram:** verify live webhook registration, bot identity, channel membership/permissions, five-channel routing, safe test delivery, retries, duplicate suppression, and Owner alerts. Do not broadcast to real audiences without approval.
7. **AI features 01–20:** test provider-backed calls in a non-production environment; verify server-side secrets, access control, audit logs, cost limits, human approval gates, reminder opt-out, and multilingual behavior. Keep training inactive.
8. **Security and data:** resolve security-advisor findings selectively; test backup/restore, RLS, role boundaries, and destructive actions on disposable fixtures only.
9. **Android release:** build signed release APKs for Owner, Customer, Worker; install on devices; test all core journeys; verify package IDs, signing, versioning, and artifact hashes.
10. **Release acceptance:** collect evidence for every acceptance test, confirm production config and rollback plan, then request explicit Owner approval for production deployment/submission.

## Current known evidence and blockers
- GitHub Actions reported successful debug APK build and Java integration compile/smoke test on 2026-12-09.
- Existing QA checklist has 64 checks, 10 marked complete (15.625%). This is a provisional checklist ratio, not a full project-completion estimate.
- Earlier live observations: Worker OTP endpoint returned otp_disabled; unauthenticated Customer API requests returned UNAUTHORIZED_NO_AUTH_HEADER; Telegram health endpoint returned ok but actual webhook/channel delivery was not proven.
- PR #10 review finding: count() path may still include soft-deleted profiles.
- PR #12 review finding: AI approvals were held in a process-local Set, not durable/user-scoped.
- PR #14 is a draft status-report PR.
- No final production release or real-device acceptance has been established by this snapshot.

## Definition of 100% complete
All acceptance tests above pass with recorded evidence; release APKs are signed and installed/tested; live Customer/Worker/Owner journeys work; Telegram delivery is proven in a controlled test; AI provider and safeguards pass; backup/restore and security checks pass; PRs are reviewed and merged intentionally; rollback is ready; Owner explicitly approves production release.

## Reporting rule
Green = passed a real test with evidence. Yellow = source/config exists but real test is pending. Red = confirmed failure/blocker. Never mark a feature complete based on a task-board status or debug build alone.
