# EarnReferIndia — Final Integrated Project Architecture
**Baseline:** 2026-12-10  
**Repository:** babitasharman595-spec/EarnReferIndiaOwnerAndroid  
**Integration branch:** eri/final-integrated-project-2026-12-10  
**Status:** Foundation and integration contract started; feature branches remain reviewable and are not silently merged.

## 1. Product boundary
One EarnReferIndia product with four connected application areas: Owner, Customer, Worker, and shared AI Work Center. Supporting services include authentication, referrals, commission ledger, reminders, notifications, Telegram, reporting, audit, backup, and health monitoring. All areas share one trusted backend identity and consistent API contracts.

## 2. Architecture rules
- Android/UI is a client only. Authorization, ownership checks, approval state, commission writes, AI provider calls, and secrets stay server-side.
- Shared business rules live in reusable Java modules, not duplicated panel screens.
- Panel modules call typed service/API interfaces; they do not query another role's private data.
- Backend identity is authoritative. Never trust a role, user ID, Owner flag, or approval state supplied by the client.
- Use fail-closed authorization, bounded inputs, safe errors, idempotency for retried mutations, and audit records for sensitive actions.
- Keep providers and persistence behind interfaces so the project can begin with safe test adapters and later connect verified cloud implementations.
- Keep configuration separate from secrets. No secret values in source, APK, documentation, prompts, or logs.

## 3. Logical modules
| Module | Responsibility |
|---|---|
| app / android-shell | App startup, navigation, lifecycle, secure WebView/native boundary, build variants |
| panel-core | Shared role/action policy, DTOs, service contracts, validation |
| owner-panel | Owner dashboard, approvals, user/worker administration, audit, scoped delete/restore |
| customer-panel | Customer profile, referral link/code, referral status, support, notifications |
| worker-panel | Worker profile, approval state, assigned tasks, progress, help and reminders |
| ai-core | 20-feature registry, task contracts, provider boundary, approval gates, usage and audit interfaces |
| referral-core | Referral attribution, uniqueness, duplicate protection and status history |
| commission-core | Calculation rules, ledger contracts, reversals and audit; no payment execution in test phase |
| notification-core | Reminder schedules, retry limits, delivery adapters and opt-out |
| telegram-integration | Webhook validation, channel routing and Owner-only actions; public send disabled by default |
| backend-adapters | Authenticated API, database and storage adapters; server-side only |
| observability | Error mapping, health checks, structured audit and privacy-safe logs |
| test-support | Synthetic fixtures, contract tests, integration tests and test data cleanup |

## 4. Shared data flow
1. User opens the relevant panel.
2. Backend authenticates the session and returns verified identity and role.
3. Panel service requests only the permitted data through the API boundary.
4. Backend enforces ownership, role, approval and row-level authorization.
5. Mutations are validated, idempotent where appropriate, and audited.
6. Notifications and AI tasks are submitted through server-side adapters with retry and opt-out controls.
7. Owner reviews sensitive flags and irreversible decisions.

## 5. Non-negotiable policies
- Owner-only Customer/Worker soft-delete and restore; deleted profiles disappear from normal views and searches; no unrelated record is affected.
- Fraud/duplicate AI is flag-only. Human Owner decision is required; no automatic suspend, reject or delete.
- Guest never receives Owner or Worker access.
- Worker sees only their own profile and assigned work. Customer sees only their own profile and referral data.
- Owner approval gates remain for risky features and actions.
- Training remains disabled until Owner enables it and privacy/retention controls are approved.
- Telegram auto-post/broadcast remains disabled until channel identity, bot permissions and test delivery are verified and Owner approves.
- Commission is ledger-only during the test stage. No salary, commission payout, payment gateway or real money movement is activated.
- Existing data, package IDs, working screens and historical source snapshots are preserved.

## 6. Environment separation
- Local/CI: synthetic data only.
- Preview: isolated test accounts and non-production integrations.
- Production: read-only inspection until explicit Owner approval for each gated change.
- Secrets are provisioned through the relevant platform's secret manager, never copied into source or chat.

## 7. Delivery definition
A module is complete only when source is present, its API contract is documented, unit and contract tests pass, integrated build passes, authorization tests pass, and required preview/device checks are recorded. CI compile success alone is not end-to-end completion.
