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


## 10. Owner-approved 24×7 flexible-work operating model — 2026-12-10
**Decision status:** Approved operating direction; feature implementation and field testing are pending.

### Owner's intent
- AI assistance should be available 24 hours a day so people can work at different times: morning, daytime, evening or night.
- Workers may have different agreed availability and work durations (for example 2, 4, 8 or 16 hours); do not force one fixed shift pattern on everyone.
- Begin with the capabilities supported by the small initial device pool and current resources. Learn from real usage, add features gradually and revise the workflow as gaps appear. Do not attempt a large all-at-once launch.
- AI should accept simple text/voice commands, understand the intended task, guide the worker, and help submit task evidence to the company system.
- When a worker cannot complete a digital step, provide a simple photo/evidence route so the person can capture the work and submit it without repeatedly navigating complex forms.

### Required workflow
1. **Availability and shift plan:** worker records preferred available hours and agreed duty duration; schedules can vary by person and day. Show planned, active, paused, completed and missed/needs-follow-up states.
2. **Task start and checkpoints:** when a task begins, record task ID, start time and expected deliverable. Provide simple checkpoints and a pause/break control. Do not infer continuous work merely because the app or phone is open.
3. **Voice/text AI commands:** support beginner-friendly commands such as "आज का काम बताओ", "यह फॉर्म समझाओ", "मुझे मदद चाहिए", "काम रोक रहा हूँ" and "काम पूरा हुआ". AI should ask a short clarification if the task is unclear.
4. **Photo evidence:** allow the worker to take a task-related photo or explicitly select a particular image from the gallery, preview it, attach the task ID and confirm upload. Do not silently scan or upload the whole personal gallery. On company-owned devices, use a company-managed work profile/storage area for work files where feasible; separate personal content if the device is shared or used personally.
5. **Offline queue:** if connectivity is unavailable, safely queue the worker-approved report/photo locally and show pending-sync status; upload when the connection returns, then confirm successful server receipt. Protect queued data and provide retry/error status.
6. **Work verification:** record the task, worker-submitted evidence, relevant timestamps, tool used, result, blocker and supervisor/customer acceptance. Evidence supports review but does not by itself prove continuous effort or quality; use task outcomes and human review.
7. **Flexible follow-up:** AI may remind the worker within their chosen notification window, help resume an unfinished task and explain next steps. Allow pause, opt-out and correction of mistaken records.
8. **Owner reporting:** summarize tasks assigned, started, paused, submitted, accepted, returned for correction and overdue, grouped by worker and agreed availability. Distinguish online/app activity from verified deliverables.

### Security and fairness
- Company-owned devices remain company property and may use company-managed accounts, work storage, device lock and documented custody controls.
- Explain clearly to each worker what work records and device-management controls are collected. Do not use hidden screen recording, microphone/camera monitoring, keystroke logging, or private-message/gallery surveillance.
- Personal-phone use remains limited to the approved EarnReferIndia AI/help tool and necessary company information; do not inspect unrelated personal data.
- Store only task-related photos/documents, with purpose, access, retention and deletion/review rules. Avoid capturing bystanders, identity documents or sensitive personal details unless genuinely required and separately authorized.
- AI can organize, remind, explain and flag missing evidence; it must not automatically punish, reject, suspend or delete a worker. Owner/human review remains required.
- Do not treat hours online, app-open time or number of photos as a productivity score. Assess agreed work, deliverable quality, accepted tasks, blockers and fair context.
- This plan does not authorize production database/schema/RLS/Auth changes, continuous surveillance, external submissions, paid services or public deployment.

### Gradual rollout
- **Pilot A:** voice/text help, flexible availability, manual task start/pause/complete and basic work log with dummy/test users.
- **Pilot B:** user-confirmed photo attachment, offline queue and sync receipts.
- **Pilot C:** Owner review dashboard, configurable reminder windows and simple outcome reports.
- After each pilot, collect worker feedback, fix confusing steps and only then expand. Keep the 3-month zero-budget and capacity limits unchanged.


## 11. Owner-approved local demand discovery, flexible matching and dual handover direction — 2026-12-10
**Decision status:** Product direction recorded; source implementation and demand verification remain pending.

### Owner's intent
- Discover real work demand in the person's own area instead of inventing a market, assuming demand, or forcing everyone into a fixed work schedule.
- People may be auto drivers, farmers, night-shift workers or have household duties; their available time, skills, travel limits and preferred work type differ.
- Search and organize genuine local opportunities from businesses, manufacturers, verified job/work websites and other legitimate sources. Match people to suitable opportunities based on area, availability, skill, transport and task requirements.
- Where a manufacturer has a production need, explore a local group model—for example, a verified business needs ten people and an eligible local group can complete a defined portion of work nearby and return the finished goods.
- Discover and validate demand first; calculate transport, materials, supervision, quality, returns/rework and other operating costs before proposing a price or rollout. Do not promise work, income or profitability before confirmation.
- The long-term development horizon is approximately three years. Build and learn in small stages; do not delay a simple usable handover until every future feature is complete.
- The Owner intends a handover arrangement with one copy for the receiving customer/party and a separate working copy retained by the Owner to continue independent development.

### Required opportunity workflow
1. Capture a real opportunity with source URL/contact, business identity, location/area, work description, number of people needed, skills, quantity, schedule, pay/compensation terms, materials, transport, quality criteria, deadline and verification status.
2. Label each opportunity as unverified, contacted, verified, trial, active, filled, paused or closed. Clearly distinguish sourced listings from direct employer confirmation.
3. Ask each worker for their area, skills, preferred task types, available time windows, maximum travel distance and accessibility needs. Allow these details to be updated and shared only for matching purposes with clear notice.
4. Match by suitability, not simply proximity or hours online. Show why an opportunity is suggested and disclose pay, travel, materials, deadlines and risks before the worker accepts.
5. For group/production work, create a trial order with written specifications, sample approval, quantity, materials custody, delivery/return responsibility, quality checks, defect/rework rules, payment timing and a named human supervisor.
6. Calculate an estimated unit cost and total cost using actual quotes/inputs for materials, transport, labor, packaging, supervision, rejected units and contingencies. Mark unknown costs as unknown; Owner/business approves the final commercial terms.
7. Keep contact and follow-up records consent-based. Do not scrape private profiles, harvest personal contact data, send unsolicited bulk messages or repurpose dating/social platforms for work recruitment without permission and platform-rule compliance.
8. Let people express interest or decline without penalty. Do not treat a lack of response as acceptance or availability.

### Market discovery safeguards
- No invented market size, demand, wages, jobs, employer verification or income claims.
- Use public job listings and direct business/manufacturer outreach only through permitted methods; retain source and last-checked date.
- Check for scams, upfront-fee requests, unrealistic pay, identity/payment fraud and unsafe work conditions; flag for human review.
- AI may find, summarize, classify and suggest opportunities, but a human must verify the employer and approve a real work order.
- Keep EarnReferIndia's work/opportunity network separate from the Owner's personal Dating App project. The analogy of people being present on platforms does not authorize combining their databases, accounts, contacts or purposes.

### Handover and retained working copy
- Prepare a customer handover copy with the agreed scope, setup instructions, operating guide, source/version inventory, configuration templates, known limitations, test evidence and ownership/access boundaries.
- Preserve a separate Owner working copy and development history so the Owner can continue future work independently.
- Do not duplicate live personal data, credentials, API keys, bot tokens or private customer/worker records into either copy. Use separate credentials, environments and authorized data exports; document any third-party license or service dependency.
- Before delivery, reconcile the exact source commit, database/configuration dependencies, build instructions, checksums, backup/restore steps and acceptance tests. State clearly what is complete, incomplete, preview-only or externally dependent.
- A customer handover must not transfer the Owner's unrelated projects, personal Dating App, private accounts or other users' data. Any customer-specific copy, license, source ownership and ongoing support terms must be agreed explicitly.

### Phased roadmap
- **Near term:** deliver the customer's agreed simple usable scope, with real opportunity records and transparent limitations; do not hold handover hostage to the full three-year vision.
- **Pilot:** test local demand discovery and a small verified group-work opportunity with dummy/test records first, then a limited real trial only after business, worker and logistics terms are confirmed.
- **Long term (up to three years):** improve area-level demand intelligence, worker matching, local work hubs, cost estimation and reporting based on observed outcomes and Owner approvals.

This section records the Owner's product and handover direction. It does not mean a live job-market crawler, employer verification service, group-production workflow, cost engine or customer handover package has already been built or tested.


## 12. Owner-approved AI operations, phone protection and learn–test–work model — 2026-12-10
**Decision status:** Requirements recorded; implementation, device compatibility and operational tests remain pending.

### A. AI operations and technology watch
- Maintain an operations view for approved app/server environments: uptime/availability, deployment/build status, runtime errors, failed jobs, backup status, storage/capacity warnings, security alerts and service dependencies.
- Alert the Owner with the affected service, observed symptom, severity, time, evidence/log reference, likely impact and safe next step. Avoid noisy alerts; group duplicates and support acknowledgement/escalation.
- Maintain a recurring technology watch for relevant new tools, security updates, platform changes and useful market capabilities. Compare usefulness, privacy/security, compatibility, reliability, pricing and lock-in; provide a recommendation and test plan.
- Discovery does not authorize installation, account creation, permission grants, production changes, data migration or paid subscriptions. Owner approval is required before such actions.
- Never expose credentials, tokens, personal data or sensitive logs in alerts or reports. Use least-privilege access, audit trails and approved secret storage.
- Backups must be verified through restore tests, not merely reported as configured. Keep recovery instructions and define who can approve recovery actions.

### B. Owner's personal phone protection
- Treat the Owner's personal phone as private and outside company device management. Do not install invasive monitoring, read private messages, inspect the whole gallery, record the screen, capture keystrokes or continuously monitor microphone/camera.
- Use only necessary, reputable and permission-minimal work/help apps. Review app permissions; avoid unknown APKs and untrusted links; keep Android and apps updated; use screen lock, device encryption where supported, account two-factor authentication and reliable device-finding/backup settings.
- Protect battery and device lifespan: avoid unnecessary background services and continuous polling, reduce needless notifications/location use, keep storage headroom, avoid heat and direct sun, use a reliable charger and follow the manufacturer's charging guidance. Do not promise a fixed battery-life improvement.
- Gallery protection: no automatic whole-gallery scanning or uploads. A person selects one specific photo for a task, previews it and explicitly confirms upload. Explain what is shared and why.
- Offer optional device-health tips based only on minimal technical signals the user knowingly shares; do not collect unrelated personal data.

### C. Fifteen company-owned learning/work phones
- Keep the 15 initial company-owned phones distinct from any additional staff duty devices. Maintain an issue/return register, assigned custodian, condition, repair and loss records.
- Configure a company-managed work profile or equivalent separation where supported. Keep work accounts, files and app data separate from personal accounts/data; disclose the device rules to each assigned person.
- Company YouTube, Facebook and other approved accounts/apps may be used for defined learning, customer/business communication and work tasks. Use official apps, role-based access, two-factor authentication, safe content rules and account recovery controls.
- Do not treat a platform account or viewing history as proof of productive work. Avoid unnecessary always-on monitoring; use transparent task records and outputs instead.
- Set data, charging, update and screen-time practices appropriate to the device and network. No paid plans, ads spend or subscriptions without Owner approval.

### D. Learn–test–practice–work loop
- Pilot a configurable four-hour learning/work block, adaptable to each person's actual availability and responsibilities rather than a mandatory universal shift.
- Suggested pilot structure: up to two hours of curated YouTube learning; a short knowledge check; guided hands-on practice; then a real or simulated task with a deliverable and review. Breaks and shorter sessions must be allowed.
- Learning content must be selected for the person's language, skill level, role and local work opportunity. Prefer official, reputable and free materials; record source, topic and last-checked date.
- Use a short pre-check and post-check to measure what the learner understood, plus a practical demonstration. Record completion, attempts, help needed and demonstrated skill—not just video watch time.
- Measure work growth through accepted deliverables, quality, timeliness, rework, customer/employer feedback and skills gained. Do not equate hours online, app-open time or video completion with competence or productivity.
- Provide accessible Hindi/voice guidance, repeat lessons, pause/resume, offline notes where feasible and a human-help path. No penalty for a low test score; recommend another lesson and practice.
- Keep individual learning records private and limited to the purpose explained to the participant. Obtain appropriate consent and define retention/access before real participant data is collected.

### E. Rollout and approval gates
1. Document current phone models, Android versions, battery/storage condition, network limits and existing app permissions before selecting device controls.
2. Test the learning flow and phone configuration on one test device with dummy accounts; check privacy boundaries, battery/background impact, app compatibility and recovery.
3. Trial with a small number of company phones and willing participants; collect feedback and correct issues before wider rollout to all 15.
4. Separately test server alerts, backup restore and technology-watch reports in a non-production or read-only environment.
5. Owner approval is required before enrolling devices in management, changing account/security settings, installing new apps, accessing live participant data, changing production infrastructure or incurring cost.

This section records requirements only. It does not claim that server monitoring, automated technology discovery, mobile-device management, battery optimization, YouTube curriculum, testing or learning analytics have already been implemented or verified.
