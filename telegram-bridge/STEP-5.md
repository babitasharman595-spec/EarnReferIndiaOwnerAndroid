# EarnReferIndia Telegram Step 5 — Welcome, Quick Replies, Join Approval & Pin Manager

This is a **preview-only** Vercel Node handler at `/api/step-five`. It does not change the live webhook or turn on auto-posting.

## Environment (server-only)
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET` (same secret used by Telegram webhook)
- `TELEGRAM_OWNER_IDS` (comma-separated numeric Telegram user IDs allowed to approve joins and pin)
- `OWNER_ALERT_CHAT_ID` (private Owner alert chat/group ID)
- Optional `TELEGRAM_WELCOME_TEXT` (supports `{name}` placeholder)

## Included behavior
- Sends a Welcome message when non-bot members join a group.
- Adds four Quick Replies: How it works, Referral help, Contact support, My progress.
- Sends Join Request approvals to the Owner alert chat with Approve/Decline buttons. **No automatic join approval**.
- `/pin` pins the message being replied to, but only for IDs in `TELEGRAM_OWNER_IDS`.
- Validates Telegram's `X-Telegram-Bot-Api-Secret-Token` header.
- Ignores bot-originated messages and unknown updates.

## Deployment and activation
Keep this endpoint on a preview deployment until the Owner IDs, Owner alert chat, bot admin permissions, and channel/group targets are verified. The existing production webhook remains unchanged. To activate, merge/deploy this route and register `chat_join_request` in Telegram's allowed updates only after Owner review. Auto-post remains OFF.
