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

## Integration audit snapshot (2026-12-18)
- Existing Vercel project environment-variable names were inspected without decrypting values.
- Production currently has the Telegram bot token and webhook secret entries.
- The required `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` entries are not present in the inspected project environment list.
- Therefore the new relay code will deliberately refuse BDG forwarding until the persistent store migration is approved/applied and both server-only variables are configured.
- No production environment variables, webhook settings, deployment, or database schema were changed during this audit.

- Supabase read-only check on 2026-12-18 confirmed `public.telegram_relay_updates` does not exist yet. The migration remains unapplied; no database schema was changed.
- GitHub Actions run #2 completed successfully for the dedicated Node.js relay test job.
