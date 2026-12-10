# Gemini — One-Pass Source Consolidation Task
You are implementing source for the existing EarnReferIndia repository, not starting a new project.

Repository: babitasharman595-spec/EarnReferIndiaOwnerAndroid  
Integration branch: eri/final-integrated-project-2026-12-10

## Mission
Inspect the complete repository and the listed existing feature branches/PRs. Produce a single coherent, buildable implementation package for Owner, Customer, Worker, shared panel core, AI Core, referral/commission foundation, reminders, Telegram boundaries, audit, backup, and tests.

## Mandatory method
1. Read existing source and project registers before coding.
2. Identify canonical files and duplicate/conflicting proposals.
3. Preserve historical snapshots and working behavior.
4. Return full files with exact paths, not disconnected snippets.
5. Do not invent missing original source; label generated replacements.
6. Keep backend authorization authoritative. Client-supplied role/user IDs are never trusted.
7. Keep secrets out of source, APKs, logs, chat and output.
8. Do not change production data, schema/RLS/Auth, credentials, deployments, domains, paid services or public Telegram sending.
9. Keep main unchanged. Work only on the integration branch or a dedicated PR branch.
10. Do not mark a feature complete without tests and evidence.

## Required modules
- Android shell and navigation
- Owner, Customer and Worker panel services/screens
- Shared panel-core policy, DTO and validation
- AI Core feature registry, runtime feature state, request/response/task contracts, provider interface, approval and audit boundaries
- Referral attribution and duplicate protection
- Commission ledger (no payment execution)
- Reminder retry/opt-out
- Telegram webhook guard and category routing (send disabled by default)
- Backend API adapter interfaces
- Error handling, audit and backup
- Unit, contract and integration tests

## Critical AI bug
Fix feature enablement so Owner enable can actually enable a feature whose default is false. Use explicit runtime state. Test default-off, Owner enable, Owner disable, unauthorized toggle, role restrictions, approval restrictions, and fraud flag-only.

## User-approved product rules
- Welcome, Login/Register, Google sign-in, Later/Guest flow; Guest has no privileged access.
- Owner can soft-delete/restore Customer/Worker only; deletion is scoped and hidden from normal views.
- Customer accesses own data only; Worker accesses own profile and assigned tasks only.
- Fraud AI flags only; Owner decides.
- Reminder retry and opt-out.
- All 20 approved AI features and role boundaries retained.
- Training remains disabled until Owner enablement and privacy controls.
- Telegram automation/broadcast remains disabled until permission checks and Owner approval.
- Commission is test ledger only; no real payouts or payment gateway.
- Preserve existing Owner email/account ownership and package identity.

## Deliverables
A. Canonical file tree with module ownership.
B. Complete source files for all changed/new files.
C. Build configuration and dependency map.
D. API/data contracts and cloud configuration key names (never values).
E. Unit/contract/integration tests and results.
F. One consolidated dependency list for anything requiring cloud retrieval.
G. One source ZIP if available.
H. Explicit list of unimplemented items and reasons.

Do not claim physical-device or production tests unless actually performed.
