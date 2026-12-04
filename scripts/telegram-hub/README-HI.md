# EarnReferIndia — Telegram Multi-Bot Hub

This service coordinates the EarnReferIndia bot and Rosie bot through one controlled message-routing workflow. The primary bot is tried first; the fallback bot is used only when the primary bot cannot post. The hub prevents duplicate copies for the same idempotency key and channel.

## Security

- Store bot tokens only in the deployment secret manager.
- Add each bot to its destination channel and grant the required posting permission.
- Private channels require a verified numeric chat ID and confirmed bot membership.
- One bot does not automatically gain control over another bot.
- Use durable shared storage for deduplication when multiple service instances run.
- Keep auto-post disabled until channel permissions and content routing are verified.

## Channel registry

See `integrations/telegram/channels.json` for channel purposes and verification status. The registry includes the official channel `@Earn_Refer_India`, updates, offers, workers, customer channels, and `@ONLINETIPSANDT`. The legacy identifier `@EarnReferIndia` is marked unverified and must not be enabled for auto-posting until its identity is confirmed.

## Setup

Node.js 20 or newer is required.

1. Configure environment variables from `.env.example` in the secure deployment environment.
2. Add real Telegram-issued tokens as `EARNREFERINDIA_BOT_TOKEN` and `ROSIE_BOT_TOKEN`.
3. Run `node scripts/telegram-hub/index.mjs check` to verify bot permissions.
4. Test one approved message in a designated channel.
5. Enable scheduled posting only after Owner approval and successful permission checks.

## Commands

- `node scripts/telegram-hub/index.mjs check` — inspect bot/channel permissions.
- `node scripts/telegram-hub/index.mjs post @ONLINETIPSANDT "Test message"` — send one test message.
- `node scripts/telegram-hub/index.mjs welcome @ONLINETIPSANDT "Welcome"` — send a one-time hub welcome message.
- `node scripts/telegram-hub/index.mjs broadcast "Approved message"` — send to configured channels.
- `AUTO_POST_TEXT="Approved content" node scripts/telegram-hub/index.mjs schedule` — start the configured scheduler.

## Response target

The integration contract defines a 30-second acknowledgement target for inbound updates. It does not mean sending unsolicited messages every 30 seconds. Webhook configuration, queue processing, role authorization, and durable idempotency must be implemented and tested before claiming this target is live.

This source file does not connect to Telegram merely by being stored in GitHub. It must be deployed to an authorized server with valid tokens and channel permissions.
