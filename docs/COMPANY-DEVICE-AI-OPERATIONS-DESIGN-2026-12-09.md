# EarnReferIndia — Company Device, AI Operations & Work Report Design
**Status:** Owner-approved design scope; implementation and device enrollment not yet verified.
**Date:** 2026-12-09

## 1. Governing decisions
- Preserve the existing EarnReferIndia application and panel architecture; extend it incrementally.
- Company-owned device inventory target: **15 Android devices**. Planned allocation: one company device per assigned Worker, up to 15 active allocations. Unassigned devices remain in company inventory.
- The app is for work coordination, duty records, written reports, support, and security. **No payment, wallet, deposit, withdrawal, payment gateway, or money-transfer feature is in scope.**
- Initial evaluation remains zero-budget; no paid MDM, AI provider, cloud tier, or other subscription may be activated without separate Owner approval.
- Telegram is for authorized work reports, alerts, and summaries; it is not an authentication channel and must never carry passwords or OTPs.
- Keep Owner as final authority for sensitive actions. AI is advisory/automating only within a narrow, tested allowlist.

## 2. Device inventory and assignment
Each company device record should include:
- Internal immutable device ID and inventory tag.
- Manufacturer/model, Android version, app version, enrollment state, last check-in, and compliance state.
- Serial/IMEI only if operationally necessary, access-restricted, and never displayed in broad reports.
- Assigned Worker ID, assignment start/end, handover checklist, and device return condition.
- State: in-stock, assigned, offline, attention-required, lost/stolen, retired.

Rules:
- One active company device per Worker by default; reassignment requires an audited handover.
- Enforce a maximum of 15 enrolled devices unless Owner explicitly changes the limit.
- Never expose device identifiers or another Worker’s device activity to ordinary Workers or Customers.
- No personal-device enrollment is implied by this design.

## 3. Company device management (MDM)
Evaluate Android Enterprise management options before implementation. Prefer zero-cost/native capabilities where they satisfy requirements; do not purchase or enroll devices until compatibility and ownership are verified.
- Company-owned fully managed / Device Owner enrollment only for devices the company owns and is authorized to manage.
- Enforce screen lock, supported OS/security updates, app allowlist, HTTPS, and approved app distribution.
- Report device online/offline, last successful check-in, app version, and policy compliance.
- Remote work-access revoke / lock must be Owner-authorized and audited.
- Remote wipe is a last-resort lost/stolen-device response, requires explicit Owner confirmation, and must be limited to company-owned managed devices. Prefer work-data removal where supported.
- No covert camera, microphone, screen, message, or personal-activity surveillance.

## 4. Privacy-preserving duty and safety features
- Worker explicitly starts/ends duty and can see duty state.
- Location sharing, if later enabled, is visible, purpose-limited, time-limited to active duty, and based on informed consent with a clear stop control.
- Camera/photo/video check-in is user-initiated; no background camera or microphone activation.
- Screen sharing is initiated by the device user for a specific support session, visibly indicated, and stoppable at any time.
- Emergency SOS routes a safety request to authorized supervisors and Owner; it does not silently activate sensors.
- Collect the minimum data needed; define retention and access rules before enabling these features.

## 5. Work report pipeline
1. Worker/Customer/authorized staff submits a typed duty or issue report in the approved panel or Telegram bot flow.
2. Server validates identity, role, message size, and routing permissions.
3. AI classifies the report, extracts a summary, detects missing fields/duplicates, and proposes a category and next action.
4. Preserve the original report immutably; corrections are appended as revisions with actor and timestamp.
5. Deliver only to authorized recipients: relevant team/Board and Owner. Owner receives the consolidated view.
6. Track received, classified, routed, acknowledged, resolved, and escalated states.
7. Telegram delivery uses durable idempotency, retries with limits, redacted content where needed, and delivery audit records.
8. Missing-report reminders respect configured duty schedules, quiet hours, and opt-out policy.

## 6. AI Command Center and safe automation
Target: automate up to 95% of *eligible routine, low-risk operational handling* only after measurement. This is an aspiration, not a current performance claim or guarantee.
Allowed after tests:
- Categorize and route reports; summarize daily/weekly activity.
- Detect duplicate/incomplete reports and request clarification.
- Send approved reminders and routine status alerts.
- Diagnose known low-risk app errors and suggest or apply reversible, allowlisted fixes in a test environment.
- Create tasks, assign follow-ups, and escalate unresolved issues.
Always require human approval for:
- Account suspension/deletion, role or permission changes.
- Access to private content outside the recipient's role.
- Remote wipe, device lock that interrupts work, or location-policy changes.
- Production deployments, database/RLS/Auth changes, secret rotation, public broadcasts, paid services, and irreversible actions.
AI must fail closed on uncertainty, log its reasoning summary/action/result, and provide a human escalation path. Fraud AI remains flag-only with Owner review.

## 7. Roles
- Owner: full business oversight and final approval.
- Security Supervisor: device compliance and security alerts; no Owner credential changes, no payment functions, no unrestricted personal-data access, no permanent deletion, no unapproved remote wipe.
- Worker: own assigned device status, duty actions, own reports, and support requests.
- Customer: own account and service/report interactions only.
- AI service identity: narrow server-side permissions, explicit task allowlist, no Owner impersonation.

## 8. Delivery phases and acceptance criteria
**Phase A — foundations (first):** inventory schema/design, role matrix, report lifecycle, Telegram routing review, audit events, device enrollment feasibility check.
Acceptance: no payment feature; role-isolated report access; original report retained; unauthorized recipients blocked; idempotent test delivery; Owner summary generated.

**Phase B — 15-device pilot:** enroll a small test subset of company-owned devices, verify assignment/return, policy status, app update, lock/revoke in test, and recovery.
Acceptance: device identity and Worker assignment match; access revoke works; no personal data collection; all admin actions audited.

**Phase C — assisted duty and support:** duty start/end, visible consent-based location only if approved, user-initiated camera/video and screen-share support, SOS flow.
Acceptance: consent and stop controls work; no background sensor access; retention and recipient rules verified.

**Phase D — AI automation expansion:** measure eligible tickets handled end-to-end, correction rate, false positives, escalation rate, and time saved. Increase automation only when quality and safety thresholds pass.

## 9. Explicit non-goals and release gates
- No payments or financial transaction processing.
- No covert tracking, recording, camera/microphone access, or screen capture.
- No automatic suspension/deletion or AI-only disciplinary decisions.
- No live production enablement, paid service, broad Telegram posting, database migration, or device wipe as part of this design-only change.
- Do not claim 15 devices are connected, enrolled, or managed until each is physically/technically verified.
- Do not claim any feature is implemented merely because it appears in this design document.

## 10. Immediate next engineering tasks
1. Inspect current report, ticket, activity/audit, Telegram routing and AI core contracts before changing schema.
2. Map existing tables/APIs to the report lifecycle; propose minimal additive migrations only after review.
3. Build a preview-only Owner device inventory view and mock data model (no real device enrollment).
4. Add tests for role isolation, device assignment cap, report immutability/revisions, Telegram recipient allowlist, idempotency, and AI approval gates.
5. Verify MDM compatibility and cost before any real device enrollment.
