# EarnReferIndia Panel Core

Java service boundaries for Owner, Worker, and Customer panel operations.

- Owner-only customer/worker deletion is explicitly authorized and audited.
- Worker task reads and updates are scoped to the authenticated worker ID.
- Customer referral and support operations are scoped to the authenticated customer ID.
- The host application must provide verified identity, persistence, transaction handling, and API authentication.

These classes are integration components, not a replacement for the existing application or its database. Do not wire destructive operations until the host repository implementation and audit persistence are tested.
