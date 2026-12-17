# EarnReferIndia Telegram Bridge

Existing Node.js/Vercel webhook adapter. The BDG forward path is additive and runs inside the existing webhook handler; it does not register or replace Telegram's webhook.

## BDG one-way route
- Sources: `@Earn_Refer_India`, `@EarnReferIndiaOffers63`
- Destination: `@bdgwinyes`
- Update type: `channel_post`
- Method: Telegram `forwardMessage` (preserves the original Telegram post/media)

## Additional server-only environment
- `BDG_SOURCE_CHANNELS=@Earn_Refer_India,@EarnReferIndiaOffers63`
- `BDG_DESTINATION_CHANNEL=@bdgwinyes`
- Optional numeric source IDs: `BDG_SOURCE_CHAT_IDS=-100...`

Existing required environment remains:
- `TELEGRAM_BOT_TOKEN`
- `TELEGRAM_WEBHOOK_SECRET`

## Important rollout gate
This code does not set or change the Telegram webhook. The existing webhook must already deliver `channel_post` updates to the existing handler. Bot must be an admin with post-reading access in both source channels and permission to post/forward in the destination.

Durable duplicate suppression is not yet implemented in this bridge. Do not enable production forwarding until a persistent idempotency store is connected and tested. The in-memory runtime of a serverless function is not durable.

Run `npm test` before deployment. Never commit secrets.
