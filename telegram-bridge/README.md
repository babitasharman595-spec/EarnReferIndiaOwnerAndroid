# EarnReferIndia ↔ Partner Telegram Bridge

Node.js/Vercel webhook adapter for allowlisted two-way text relay between approved Partner chats and EarnReferIndia chats.

## Environment
- TELEGRAM_BOT_TOKEN (server-only secret)
- TELEGRAM_WEBHOOK_SECRET (1-256 chars; only A-Z a-z 0-9 _ -; use 32-64 random URL-safe chars)
- TELEGRAM_WEBHOOK_URL
- PARTNER_CHAT_IDS (comma-separated numeric Telegram chat IDs)
- ERI_CHAT_IDS (comma-separated numeric Telegram chat IDs)

## Routes
- GET /api/telegram-relay: health/configuration-presence only
- POST /api/telegram-relay: webhook, validates Telegram secret header
- node scripts/set-webhook.js: explicitly registers webhook after deployment

## Safety and current limitations
The last channel snapshot showed five active official channel records but auto_post_enabled=false and an empty queue. The claimed 30% partner connectivity has not been independently verified by this connector. Real numeric chat IDs are not present in the handoff; do not guess them. Bot must have read/post permissions in each configured chat. Text-only relay; ignores bot-originated messages and unapproved chats to prevent loops and leakage. Does not turn on global auto-posting. Production webhook is not changed by uploading these files.

Never commit bot tokens, webhook secrets, chat IDs, service-role keys, or Owner JWTs.
