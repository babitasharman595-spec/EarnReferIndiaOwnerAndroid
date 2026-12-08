# EarnReferIndia — Secret Keys and Access Policy

This document defines the security policy for connecting and maintaining Telegram bots, channels, individual users, and the Owner Panel. **Never place secret values in GitHub, Telegram messages, public channels, source code, or ordinary logs.**

## Secrets currently stored in Vercel

### Project: `earnrefer-channel-poster`
- `SETUP_KEY` — reserved for authorized setup operations.
- `WEBHOOK_SECRET` — reserved for webhook authenticity verification.
- `ACCESS_KEY_MASTER_SECRET` — reserved for deriving scoped channel and user credentials in a future implementation.
- `BOT_TOKEN` — not configured with a real Telegram-issued token yet.

### Project: `earnreferindia-owner-control-panel`
- `OWNER_PANEL_API_SECRET` — reserved for authenticated service-to-service communication. The Owner Panel and backend must implement and verify this authentication before the secret is considered active.

The listed configured secrets are stored as sensitive Vercel environment variables for Production and Preview. Their values are intentionally hidden in the Vercel dashboard/API. Storage does not mean that application code already consumes or validates them. Do not describe reserved secrets as live credentials until implementation and runtime tests pass.

## Telegram-issued bot tokens

We cannot fabricate valid Telegram bot tokens. Obtain each real token from Telegram's BotFather and enter it directly into the appropriate Vercel sensitive environment variable. Never paste a token into this chat, GitHub, source files, or a public channel.

The current integration also needs an explicit environment-variable mapping review: the hub script references `EARNREFERINDIA_BOT_TOKEN` and `ROSIE_BOT_TOKEN`, while the poster project currently has a `BOT_TOKEN` variable. Align the code and deployment configuration before runtime use. Rosie’s token is not configured.

A bot must be added to each target channel and granted the required administrator permission, including `can_post_messages`, before posting can work.

## Channel and individual credential policy

- A public Telegram channel `@username` is an identifier, not a secret credential.
- Maintain a separate internal channel record and permission status for each channel. A channel-scoped signing key may be derived from `ACCESS_KEY_MASTER_SECRET` only after the derivation and verification logic is implemented.
- Issue a unique personal credential only after the person's identity, account record, and role (Owner, Admin, Staff, Worker, or Customer) have been verified.
- Store only a secure hash of each personal credential in the database. Deliver the raw credential to its owner through a secure one-time process.
- Never share one person's credential with another person. Never distribute the Owner credential to all users.
- Support expiry, revocation, rotation, and audit records containing the subject, role, issuer, timestamp, and reason.
- Do not issue personal keys until the user database and role-based authorization flow are connected and tested.

## Known channel identifiers (not credentials)

- `@ONLINETIPSANDT`
- `@EarnReferIndia`
- `@EarnReferIndiaUpdates`
- `@EarnReferIndiaOffers63`
- `@EarnReferIndiaWorkers`
- `@EarnReferIndiaCustomers36`
- `@EarnReferIndiaCustomers`

At runtime, verify each channel's actual chat ID, bot membership, and posting permission. Private channels require their actual chat identifiers and confirmed bot membership.

## Safe secret rotation and release procedure

1. Select the correct Vercel project and environment.
2. Add or rotate the relevant value as a sensitive environment variable. Do not expose the value in chat or logs.
3. Test the integration in Preview first.
4. Verify authentication, channel membership, posting permissions, and failure handling.
5. Promote to Production only after the implementation and tests pass and the required release approval is present.
6. Revoke old webhook credentials, sessions, or personal credentials as applicable, and record the rotation in the audit log.

## Hub commands

```bash
node scripts/telegram-hub/index.mjs check
node scripts/telegram-hub/index.mjs post
node scripts/telegram-hub/index.mjs welcome
node scripts/telegram-hub/index.mjs broadcast
node scripts/telegram-hub/index.mjs schedule
```

These commands are operational only after the hub script is deployed, all required environment variables are configured, and the bots have the required channel permissions. Before enabling scheduled Production posting, implement and test duplicate prevention and durable shared state.

## Current integration status

- Vercel secret storage: configured for the four named secrets above; values are not exposed here.
- Telegram bot tokens: pending valid Telegram-issued tokens.
- Rosie bot token: pending.
- Channel membership and posting rights: not yet verified through Telegram.
- Per-person credentials: not issued; verified user identities, roles, database storage, and revocation flow are prerequisites.
- Owner Panel authentication: secret reserved; application-side enforcement and end-to-end tests remain pending.
- Live posting, welcome messages, broadcasts, and schedules: not confirmed active.
