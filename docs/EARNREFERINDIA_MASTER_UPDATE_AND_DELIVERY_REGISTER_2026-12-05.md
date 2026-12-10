# EarnReferIndia — Consolidated Master Update & Delivery Register
**Updated:** 2026-12-05  
**Working branch:** eri/owner-android-source-handoff-2026-12-04  
**Repository:** babitasharman595-spec/EarnReferIndiaOwnerAndroid  
**Purpose:** Preserve the existing project and consolidate all verified work, approved requirements, source inventory, build evidence, and next implementation stages. This file is a working register, not a claim that every feature is already implemented.

## 1. Governing rules
- Continue the existing EarnReferIndia project; do not rebuild from scratch or discard existing working files.
- Preserve prior Owner approvals, package identity, settings, working features, and source history.
- Do not merge to main, deploy production, change live database/schema/policies, delete user data, expose secrets, activate paid services, or publish publicly without the required Owner approval.
- Initial evaluation remains zero-budget for 3 months, capacity 5 Workers and 2,000 Customers. No paid upgrade or public launch without approval.
- AI fraud/duplicate detection may flag only; a human Owner decides. No automatic suspend/delete/reject.
- AI training for Customer/Worker remains disabled until Owner enables it and privacy/retention settings are approved.
- Customer/Worker deletion must be scoped, soft-delete only, disappear from normal lists/search/dashboard, and be recoverable only by Owner.
- Guest access must never grant Owner/Worker privileges.
- Never store or print credentials, API keys, bot tokens, or secrets in source/docs.

## 2. Verified work completed
### Owner Android
- Existing Owner Android project and APK workflow are present on this working branch.
- Build workflow run 47508926716 completed successfully on 2026-12-05.
- Steps passed: checkout, Java 17, Gradle, Android SDK install, debug APK build, APK existence, package metadata, SHA-256, artifact upload.
- Artifact: EarnReferIndia-Owner-0.2.3-debug-apk (artifact ID 15927977335).
- Artifact SHA-256: 99483c1382ed0846f61ca6a8e2bb7300ff73970f474176e939fc8209fb122f78.
- A second older workflow run 47508926693 also succeeded and produced v0.2.2; v0.2.3 is the newer artifact.
- APK compilation is verified; physical installation, live login and end-to-end panel behavior still require device verification.
- Owner Android is currently a hardened WebView wrapper that opens the existing panel origins, not a fully native implementation of every planned feature.

### GitHub
- Work is isolated to branch eri/owner-android-source-handoff-2026-12-04 and draft PR #3.
- Main branch has not been changed; PR #3 has not been merged.
- Owner QA report was committed to the working branch.
- PR #2 (AI/Telegram related) remains draft/unmerged.

### Vercel inspection
- Existing projects include Owner Control Panel, Customer Portal and Worker Portal, plus supporting handoff/bot/report projects.
- Latest inspected deployment file trees for Owner, Customer and Worker each contain a single HTML file. This is not a complete multi-file source handoff.
- Latest queried deployments were READY, but READY alone does not prove login, navigation, backend persistence or all business flows.
- Runtime error query over the inspected 24-hour window returned no errors; this is not an end-to-end functional test.
- No Vercel-to-GitHub project linkage was visible in the inspected team context. Do not create a linkage without Owner approval because it can trigger deployments.

## 3. Existing source inventory
Available verified source/handoff materials include:
- Owner Android Java WebView source, Android manifest, Gradle files and APK workflow.
- Telegram Java bot source (current webhook-oriented and legacy long-polling versions).
- Device Connector Node.js source, Supabase Owner Auth helper, ZIP helper, build script, public HTML, tests and reports.
- Preview Safety Patch source and tests.
- AI Feature Decision Register and project handoff/QA reports.
- Historical archives and checksums.

The currently verified source packs do **not** establish a complete editable Customer Panel and Worker Panel JavaScript/Android source tree. Do not invent missing original source or label a generated replacement as the original. Recover the latest authoritative panel sources from the user's existing project files/connected storage, then reconcile changes against the live deployed HTML before replacing anything.

## 4. Approved product requirements to implement
### Entry and authentication
- Welcome screen; Login and Register choices; Google sign-in/registration; Later / Continue as Guest.
- Guest is restricted from privileged Owner/Worker functionality.
- Owner manual credential reset; do not expose credentials in chat.
- Worker login checks role and approval state.
- Customer login checks role/profile and active account as applicable.
- Registration rule retained from Master Transfer: first 10 registrations require email and secure password; from registration 11 onward required profile fields become mandatory.
- Invitation → registration → selfie/profile (where applicable) → Owner approval → referral attribution flow.

### Owner, Customer and Worker panels
- Owner: dashboard, user/worker management, approvals, role permissions, reports, scoped soft-delete/recovery, audit logs, cost and system health.
- Customer: registration/login, profile, referral link/code, attribution/status, commissions where applicable, notifications and support.
- Worker: registration/login, approval, tasks, performance, referrals, earnings/commission records, notifications and help.
- All panels must use consistent backend identities, role checks, status handling and data persistence.

### Referral and commission
- Unique referral code/link, attribution, status tracking, duplicate detection, commission calculation, Owner audit and immutable history.

### AI feature register — all 20 approved
01 AI Work Center; 02 AI Daily Business Report; 03 AI Referral Growth Analytics; 04 AI Fraud & Duplicate Detection (flag only, Owner decision); 05 AI Customer Support; 06 AI Worker Help; 07 Automated Reminders (retry/opt-out); 08 Telegram Owner Alerts; 09 Multi-language Support; 10 Campaign & Content Assistant; 11 Referral Link & Code Assistant; 12 Commission Audit; 13 App Health & Error Assistant; 14 Staff Training & Knowledge Base; 15 Task Assignment & Follow-up; 16 Cost & Budget Dashboard; 17 Privacy & Security Watch; 18 Feedback & Satisfaction Analysis; 19 Retention & Re-engagement Suggestions; 20 Forecast & Business Planning.

### Training
- Configurable one-week learning allocation per Customer/Worker, attendance/progress/completion/auditable records.
- Keep disabled until Owner enablement and privacy/retention approval.

### Telegram
- Telegram is the intended central Owner reporting/control channel.
- Preserve exactly five official EarnReferIndia channels; exclude the user's personal channel.
- Keep auto-post/public posting disabled until exact content and destination are Owner-approved.
- Preserve webhook; do not switch to long polling with the same bot token while webhook is active.
- Never reveal token/secret values.

### Security and operations
- Review Supabase Auth, RLS policies, Edge Functions, Storage and Security Advisor read-only first.
- Least-privilege roles, private storage, audit trail, backup/recovery, session controls and safe error handling.
- No real-user deletion during testing.
- Verify Firebase/FCM project identity before linking.

## 5. Required implementation and verification order
1. Fix and test Owner / Customer / Worker opening and login flow on real Android devices.
2. Recover and reconcile full editable Customer and Worker panel source; preserve existing UI and working features.
3. Consolidate complete Owner, Customer, Worker and shared JavaScript/API source in the existing project structure.
4. Complete Supabase Auth/role/profile/persistence/referral integration after read-only schema/policy review and required approval for production changes.
5. Complete referral, invitation, approval, commission and audit workflows.
6. Complete Telegram alerts/reminders and test safely without public posting.
7. Implement the approved AI features in stages with Owner controls.
8. Add configurable inactive training module.
9. Complete security, privacy, backup, monitoring and cost controls.
10. Build separate Owner, Customer and Worker APKs; verify package IDs, versions, hashes, install, launch, login, role isolation, navigation, data persistence and notifications.
11. Prepare one consolidated source handover with JavaScript/Java/Gradle/config templates, documentation, checksums and final test report.
12. Only after explicit approval: merge, production deployment, schema/policy writes, public launch or paid service activation.

## 6. Release acceptance checklist
- [ ] Owner APK installs, opens and logs in.
- [ ] Customer APK installs, opens and registers/logs in.
- [ ] Worker APK installs, opens and logs in only after approval.
- [ ] Welcome / Google / Guest flow behaves correctly.
- [ ] Guest cannot enter privileged panels.
- [ ] Role isolation and Owner permissions pass.
- [ ] Referral attribution and duplicate handling pass.
- [ ] Commission calculation and audit pass.
- [ ] Reminder opt-out/retry works.
- [ ] Telegram Owner alerts pass private test.
- [ ] Customer/Worker scoped soft-delete and Owner recovery pass with test accounts only.
- [ ] AI fraud flags require human Owner review.
- [ ] Training remains inactive until Owner enables it.
- [ ] Backup, privacy, security and zero-budget limits verified.
- [ ] All three APKs and complete source handover checksummed and delivered.

## 7. Delivery integrity
This register is committed as a project coordination document only. It does not replace the actual JavaScript/Java source files, does not fabricate unavailable Customer/Worker source, and does not authorize production changes. Every implementation item must be backed by source diff, build/test evidence and a read-back verification before it is marked complete.

## 8. Follow-up source hardening — 2026-12-05
- Updated both the Worker panel HTML snapshot and its extracted JavaScript mirror.
- Worker access now requires a matching `profiles.role === "worker"` AND a linked Worker row for the authenticated user; a Worker row alone no longer bypasses the profile-role check.
- Updated both the Customer panel HTML snapshot and its extracted JavaScript mirror.
- Customer access now requires a linked Customer row; missing/error profile links sign the session out and show a clear message rather than opening an incomplete dashboard.
- Read-back verification confirmed all four changed files contain the new checks.
- These are source-branch changes only. No Vercel production deployment or live database change was made.
- Browser/device authentication tests, real account role checks, and end-to-end panel opening remain pending. Do not mark login fixed until those tests pass.


## 9. Owner-approved Rural Digital Work Network decision — 2026-12-10
**Decision status:** Approved concept and planning requirement; implementation not yet verified.

### Owner decisions
- Allocate the initial 15 company-owned devices using **both demonstrated economic need and work responsibility/reliability**. Priority is to people who cannot reasonably afford a suitable smartphone (the Owner cited an approximate ₹15,000 entry cost) and who accept clear work duties and device-care rules.
- These 15 devices are intended as long-term assigned-use devices for selected people/locations, while ownership remains with the company and assignment, condition, repair, return/replacement and custody are recorded.
- Keep a separate pool/arrangement for additional company devices issued to people working 4-hour or 8-hour daily shifts. Do not count these duty devices as part of the initial 15 unless the Owner later says so.
- On personal phones, provide only the approved EarnReferIndia AI/help tool and necessary company information. Do not collect personal phone contents, private messages, passwords, photos or unrelated activity.
- For the first three months, prioritize **contact-network growth and AI/digital tool training together**, not one after the other.
- Continue the zero-budget pilot constraint, with initial capacity of 5 Workers and 2,000 Customers; no paid upgrades, forced fees, payment gateway or new recurring cost without explicit Owner approval.

### Product/workflow requirements to plan
1. **Device register:** device ID, model/condition, assigned person and location, issue/return dates, approved apps/accounts, duty schedule where relevant, repair/loss report and Owner audit history.
2. **Need + responsibility allocation:** document eligibility and a fair review (economic need, actual work role, availability, care agreement and training support). Avoid collecting unnecessary sensitive financial documents.
3. **AI Work Assistant:** Hindi/voice-first guidance for beginner users; explain the task, recommend an approved free tool, show step-by-step instructions, validate form fields and request human confirmation before external submission or consequential action.
4. **Free Tools Library:** maintain a reviewed catalogue of free/available tools, what each does, eligibility/limits, safe-use instructions, privacy notes and fallback alternatives. Never promise a free tier will remain free or bypass a provider's terms/limits.
5. **Local Work Hub:** connect manufacturers/businesses with local workers where travel is difficult; record work specifications, sample/training material, delivery/logistics, quality criteria, acceptance/rework and agreed compensation before assigning production work. AI may teach and assist; an authorized human/manufacturer approves quality and work acceptance.
6. **Contact and opportunity CRM:** track business/customer/supplier/transport contacts, consent and contact purpose, follow-up status, source and next action. No unsolicited bulk messaging or scraping.
7. **Transparent work evidence:** record assigned task, work-related time/status, tool used, submitted deliverable or relevant public link, customer/manufacturer feedback, blockers and supervisor acceptance. Social-platform activity logs must be limited to company tasks and disclosed to workers; do not capture private conversations or perform hidden surveillance.
8. **Manual + online continuity:** support an offline/manual register and later reconciliation; Telegram is the preferred operational communication/alert channel, not the sole system of record. Keep EarnReferIndia/backend records authoritative and provide a practical fallback such as phone/SMS and manual reporting. Do not assume Telegram is outage-proof or claim a global usage percentage without evidence.
9. **Privacy/security:** company devices use company-managed accounts and least-privilege access; protect sessions, enable device lock and recovery procedures, and keep secrets out of Telegram messages and source files. Personal accounts remain separate.
10. **Pilot outcome measures:** device utilization and condition; people trained; active contacts and qualified opportunities; tasks offered/completed/accepted; travel avoided where measurable; quality/rework; time spent; actual income received where voluntarily reported/verified; user satisfaction; and cost per completed task.

### Three-month staged pilot
- **Month 1 — Foundation and learning:** device custody register, beginner onboarding, Hindi/voice instructions, approved free-tool catalogue, contact CRM and manual/online reporting; start small with test tasks.
- **Month 2 — Local opportunity trials:** onboard a small number of verified manufacturers/service providers; test remote demonstrations, samples/material movement and local work hubs; record logistics and quality outcomes.
- **Month 3 — Evidence and decision:** reconcile records, measure completed/accepted work and real outcomes, review safety/cost/retention, identify failed assumptions and prepare an Owner decision on whether/how to scale.
- Keep AI training and data collection within the already approved privacy and enablement gates; this new decision does not silently activate inactive training features.

### Implementation order (planning only)
A. Inspect existing panels/backend/Telegram integrations and identify reusable source before changing anything.
B. Draft the data model and screen/workflow specification for Device Register, Tool Library, Contact CRM, Local Work Hub and Work Log.
C. Prepare a no-cost prototype/preview and test with dummy records; do not alter production schema, RLS/Auth, live users or production deployment without explicit Owner approval.
D. Verify Telegram notifications privately; keep public channel auto-posting OFF unless separately approved.
E. Obtain Owner approval before purchasing/issuing devices, creating external accounts, sending outreach, sharing personal data, or starting paid/logistics commitments.

This section records the Owner's approved direction. It is not evidence that device inventory, AI guidance, local work hubs, CRM, Telegram fallback or tracking features have already been built or tested.
