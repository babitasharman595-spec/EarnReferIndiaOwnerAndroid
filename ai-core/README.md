# EarnReferIndia AI Core

This module is the shared AI orchestration and source-backup foundation for the Owner, Worker, Customer, and Telegram workflows.

## Included
- Provider-neutral AI interface; connect it to an approved model gateway on the server.
- Asynchronous task coordinator with audit events and Owner approval gates.
- Approved AI feature registry (01–20).
- Source ZIP backup manager with SHA-256 manifest and credential/runtime exclusions.

## Security and operating rules
- Never put model keys, Telegram bot tokens, signing keys, or owner credentials in source code or Android APKs.
- AI output is advisory. Fraud detection can flag only; the Owner must review. AI cannot automatically suspend, delete, or reject a person.
- Privileged actions, broadcasts, commission changes, and credential issuance require explicit server-side authorization and Owner approval.
- The 30-second response objective is an acknowledgement/queue target, not a promise that every AI job finishes in 30 seconds. Use progress acknowledgements for longer jobs.
- Connect a real AIProvider implementation through the approved server-side AI gateway before enabling model execution.

## Build
Compile with Java 11 or newer. This directory is a standalone module source until the Android/backend Gradle projects are located and their build files are available.
