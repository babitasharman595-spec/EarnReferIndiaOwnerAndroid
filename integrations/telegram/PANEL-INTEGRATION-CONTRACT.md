# EarnReferIndia Telegram and Panel Integration Contract

## Service boundaries

- **Telegram Hub:** owns bot tokens, webhook validation, channel routing, retry policy, idempotency, and delivery logs.
- **Owner Panel:** manages channel registry, approval gates, bot health, posting policy, audit history, and emergency pause.
- **Worker Panel:** receives assigned tasks, due dates, status changes, and role-scoped reminders.
- **Customer Panel:** receives customer-specific referral updates and support responses. Never broadcast private customer data.
- **Android applications:** call authenticated backend APIs. Bot tokens must never be packaged in APKs.

## Response service-level target

Acknowledge an incoming Telegram update immediately and aim to provide a meaningful reply within 30 seconds. This is an operational target, not a guarantee. Use a queued job for slower work and send a progress acknowledgement before the deadline. Do not send unsolicited messages every 30 seconds; that would create spam.

## Channel routing

Use `channels.json` as the channel registry. Each channel must have:
- A verified Telegram chat identifier.
- A verified bot membership record.
- Explicit posting permission.
- An approved content category and destination.
- A stable idempotency key for every outbound message.

Do not cross-post the same content to every channel by default. Route content by the channel purpose. Require Owner approval for broadcasts, welcome campaigns, and policy changes.

## Security requirements

- Load tokens only from server-side secret storage.
- Validate Telegram webhook secret headers before processing updates.
- Apply role-based access control to Owner, Admin, Staff, Worker, and Customer actions.
- Store credentials as hashes; support expiry, rotation, and revocation.
- Rate-limit inbound commands and outbound messages.
- Redact tokens, personal data, and private invite links from logs.
- Keep an append-only audit record for privileged actions.
- Use durable shared storage for idempotency and job state when more than one server instance runs.

## Required API modules

| Module | Required operations |
|---|---|
| Owner | list channels, test permissions, approve/reject queued posts, pause/resume posting, inspect audit log |
| Worker | list assigned tasks, acknowledge task, update task status, request help |
| Customer | view own referral status, request support, receive opted-in notifications |
| Hub | accept webhook, verify secret, deduplicate update, route command, queue response, record delivery |

## Acceptance tests before production

1. Each bot authenticates using a real Telegram-issued token.
2. Each configured channel resolves to the intended chat.
3. Bot membership and `can_post_messages` are verified per channel.
4. Duplicate webhook deliveries do not create duplicate replies or posts.
5. A test inbound message receives an acknowledgement within 30 seconds under normal load.
6. Owner-only commands reject Worker and Customer roles.
7. Worker and Customer endpoints enforce record ownership.
8. Auto-post is disabled until the Owner enables it after successful tests.
9. Retry exhaustion creates an alert rather than an infinite send loop.
10. Secret values never appear in Git history, APKs, or logs.
