# EarnReferIndia Telegram Multi-Bot Hub

This service coordinates EarnReferIndia and Rosie bots through a controlled message-routing workflow. The primary bot is attempted first; Rosie is a fallback only. Duplicate delivery is prevented by an idempotency key and channel state.

## Security
- Store bot tokens only in the deployment secret manager.
- Add each bot to its destination channel and grant the required posting permission.
- Private channels require a verified numeric chat ID and confirmed bot membership.
- One bot does not automatically gain control over another bot.
- Keep auto-post and broad broadcast disabled until Owner approval and permission tests succeed.
- The legacy identifier `@EarnReferIndia` is excluded from default destinations until its identity is confirmed.

## Setup
1. Configure the variables in `.env.example` in the secure deployment environment.
2. Add real Telegram-issued tokens as `EARNREFERINDIA_BOT_TOKEN` and `ROSIE_BOT_TOKEN`.
3. Run `node scripts/telegram-hub/index.mjs check` to inspect bot permissions.
4. Test one approved message in one designated channel.
5. Enable `AUTO_POST_ENABLED=true` and `ALLOW_BROADCAST=true` only after Owner approval and successful tests.

## Commands
- `node scripts/telegram-hub/index.mjs check` — inspect bot/channel permissions.
- `node scripts/telegram-hub/index.mjs post @ONLINETIPSANDT "Test message"` — send one message to one channel.
- `node scripts/telegram-hub/index.mjs welcome @ONLINETIPSANDT "Welcome"` — send a one-time welcome message.
- `node scripts/telegram-hub/index.mjs broadcast "Approved message"` — requires `ALLOW_BROADCAST=true`.
- `node scripts/telegram-hub/index.mjs schedule` — requires `AUTO_POST_ENABLED=true` and approved content.

## Response target
The integration target is an immediate acknowledgement and a meaningful reply within 30 seconds under normal load. This is not a guarantee and does not mean sending unsolicited messages every 30 seconds. Webhook handling, durable queues, role authorization, and shared idempotency storage must be deployed and tested before claiming the target is live.

## Deployment
Source code in GitHub is not itself a live Telegram connection. The service needs a deployed runtime, valid Telegram-issued bot tokens, verified channel IDs, bot administrator membership, and explicit posting permissions.
