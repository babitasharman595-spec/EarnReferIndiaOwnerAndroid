# EarnReferIndia AI Panel Integration Map

Status: integration contract and handoff specification. This file does not claim live service connectivity.

## 1. Central topology

Owner Panel / Customer Panel / Worker Panel
        | authenticated HTTPS APIs
        v
EarnReferIndia Backend (role checks + database + audit log)
        |                         |
        v                         v
AI Task Gateway              Telegram Notification Dispatcher
        |                         |
        v                         v
Approved AI Provider         Purpose-specific Telegram channels

The browser AI panel is a client only. It must never hold provider keys, bot tokens, database credentials, or privileged Owner secrets.

## 2. Panel-to-AI responsibilities

| Source | Allowed AI use | Required authorization |
|---|---|---|
| Owner | Daily reports, growth analytics, commission audit, fraud review, forecasts, privacy/security summaries | Owner role; sensitive exports require explicit Owner action |
| Worker | Assigned-task help, training answers, task summaries, reminders | Worker role; only own profile and assigned tasks |
| Customer | Referral guidance, FAQ/support, own referral status | Customer role; only own account and referral data |
| Telegram | Send approved alerts and channel-specific updates; receive commands only from verified admins | Bot token on server; verified chat ID and admin identity |

## 3. Canonical API contract

The existing Vercel proxy routes are intended to forward authenticated requests to these backend paths:

- POST /v1/ai/tasks — submit { feature, prompt, source }; backend derives user identity and role from verified token.
- GET /v1/ai/tasks/{taskId} — read only tasks visible to the caller.
- GET /v1/owner/ai/summary — Owner-only AI operations summary.
- POST /v1/owner/ai/review/{flagId} — Owner records a decision on a fraud flag.
- POST /v1/worker/ai/help — Worker assistant; server scopes data to the authenticated worker.
- POST /v1/customer/ai/support — Customer assistant; server scopes data to the authenticated customer.
- POST /v1/telegram/events — internal server-to-server notification enqueue only; never expose as an unauthenticated browser action.

The backend must validate every route and object-level permission. A client-supplied role, owner ID, customer ID, worker ID, channel ID, or task owner is never trusted.

## 4. Telegram routing contract

Use a server-side allowlist mapping logical event types to verified Telegram chat IDs:

- owner_alert -> Official Owner alert destination
- customer_update -> Customer updates destination
- worker_update -> Worker updates destination
- offer_announcement -> Offers destination
- public_project_update -> Official public destination

The chat IDs must be verified by the account Owner and stored as server secrets/configuration. Do not guess chat IDs from public usernames. The bot must be an administrator with the minimum required posting permission.

Broadcasting stays disabled by default. Require both AUTO_POST_ENABLED=true and ALLOW_BROADCAST=true, plus an explicit approved message/event. Routine AI task completion must not broadcast to all channels. Use a durable idempotency key to prevent duplicate posts and a per-channel rate limiter.

## 5. AI safety and decision rules

- Fraud and duplicate detection may create flags only. No automatic suspend, reject, or delete.
- Any account deletion, suspension, commission adjustment, payment action, public announcement, or bulk message requires Owner approval and an audit record.
- Reminders must support retry limits, opt-out, quiet hours, and delivery audit.
- AI outputs are suggestions until validated by backend policy and, where required, Owner approval.
- Do not send passwords, OTPs, API keys, bot tokens, payment credentials, or unnecessary personal data to AI providers or Telegram.
- Keep customer and worker data isolated by authenticated identity and server-side access policy.

## 6. Operational response target

Acknowledge accepted work promptly and return a task ID. Do not promise that every task completes within 30 seconds. Long-running work must run asynchronously with status polling or a verified callback. Telegram delivery is a separate queued job.

## 7. Required deployment configuration

Configure only in the relevant server-side secret manager:

- EARNREFER_BACKEND_URL
- EARNREFER_AI_BACKEND_URL (optional if AI shares the backend)
- Approved AI provider credentials
- Telegram bot tokens and verified chat IDs
- Authentication/JWT verification configuration

Do not place these values in HTML, Java source constants, Git commits, browser storage, or chat messages.

## 8. Acceptance checklist for the service owner

- [ ] Owner, Customer, and Worker applications use the same trusted identity issuer or a verified token exchange.
- [ ] Backend rejects missing, expired, invalid, and wrong-role tokens.
- [ ] Object-level access checks prevent cross-customer and cross-worker data access.
- [ ] AI provider calls occur server-side only.
- [ ] AI task status and audit records persist in the backend.
- [ ] Telegram webhook secret, admin allowlist, destination chat IDs, idempotency, and rate limits are verified.
- [ ] Broadcast remains off until Owner explicitly enables it.
- [ ] Fraud flags require human Owner review.
- [ ] Deployment and end-to-end verification are completed before claiming live integration.

## 9. Current delivery boundary

The AI Work Panel UI and Vercel AI proxy exist in the working Git branch. This integration map defines the backend and Telegram contracts needed to connect all panels. It is not proof that backend endpoints, database, AI provider credentials, Telegram permissions, or production deployments are configured.
