# EarnReferIndia — Android Panels and Shared Integration Source

This repository contains the Android WebView shells for the existing Owner, Customer, and Worker web panels, preserved web-panel source snapshots, and shared AI orchestration and secure Telegram integration foundations.

## Android debug builds

The GitHub Actions workflow `.github/workflows/build-apk.yml` builds all three Android variants with Java 17, Gradle 8.9, Android SDK 35 and Build Tools 35.0.0:

- Owner: `in.earnreferindia.owner` → `https://earnreferindia-owner-control-panel.vercel.app/`
- Customer: `in.earnreferindia.customer` → `https://earnreferindia-customer-portal.vercel.app/`
- Worker: `in.earnreferindia.worker` → `https://earnreferindia-worker-portal.vercel.app/`

Version: `0.2.4-preview` (versionCode 6); minimum Android API 23. The workflow verifies package IDs, calculates SHA-256 checksums, and uploads a 14-day debug artifact. These are preview/debug builds, not production-signed releases.

## Security baseline

- HTTPS only; cleartext traffic disabled; SSL errors rejected.
- File/content access and mixed content disabled; third-party cookies disabled.
- Only the three EarnReferIndia panel origins and explicitly required identity/API hosts are allowed in the WebView.
- No AI provider keys, Supabase service-role keys, Telegram bot tokens, Owner passwords, or signing keys are embedded in the APK or committed source.
- Backend authorization and Supabase Row Level Security remain the source of truth for Owner, Worker, and Customer access.

## AI and automation status

The shared AI core registers the 20 Owner-approved feature areas and defines server-side provider, task-coordination, audit, and approval boundaries. It is an integration foundation, not proof that a live model provider or all 20 workflows are active. AI execution must remain server-side. Fraud detection may flag only; an Owner must review before any suspend/delete/reject decision. Training/LMS stays disabled until the Owner configures and enables it. Reminders must respect retry limits, quiet hours, opt-out, and audit logging.

Telegram routing and broadcast safeguards are present as source foundations. Posting, scheduled auto-post, and broad broadcast remain disabled until bot tokens, verified chat IDs, admin rights, durable idempotency, and test delivery are confirmed.

## Release gates

Debug compilation and package verification do not prove device installation, live login, end-to-end role isolation, production signing, or production deployment. Those checks must pass before a production release. Never add secrets or private signing material to this repository.
