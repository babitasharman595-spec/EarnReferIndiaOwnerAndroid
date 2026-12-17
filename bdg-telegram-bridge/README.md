# EarnReferIndia BDG Public Result Bridge

Isolated module for relaying **already-declared public Win Go 30s results** to `@Earn_Refer_India`. It does not predict outcomes, create betting signals, place bets, log in to BDG, or bypass access controls.

## Current state

- Engine source added; not deployed or running.
- The three supplied domains could not be inspected reliably by the available public page reader.
- No official, publicly accessible result-feed endpoint has been verified yet.
- `BDG_SOURCE_VERIFIED` defaults to false and `BDG_AUTO_POST` defaults to false. The monitor therefore fails closed until the source is verified and configuration is deliberately completed.
- In-memory duplicate protection is for local tests only. Production requires a durable idempotency store (e.g. existing database integration) before auto-posting.

## Telegram routing

- Win Go 30s results route only to `@Earn_Refer_India`.
- Win Go 1Min results route only to `@EarnReferIndiaOffers63`.
- Other game periods are rejected; no deposit, withdrawal, payment, or betting controls are included.
- Delivery remains disabled until the official public source is verified, secrets are configured securely, and channel posting permissions are tested.

## Expected feed contract

Configure `BDG_RESULTS_FEED_URL` only after confirming an official public HTTPS JSON feed on an allowlisted host. The endpoint must return one declared result for Win Go 30s or Win Go 1Min:

```json
{
  "game": "Win Go 30s",
  "period": "period-id",
  "result": "officially-declared-result",
  "declaredAt": "2026-12-17T10:00:00Z",
  "sourceUrl": "https://same-allowlisted-host/path"
}
```

This is a required adapter contract, **not a claim that BDG currently exposes this API**. Do not infer results from timers, prediction pages, third-party Telegram posts, or undocumented/private endpoints.

## Run

```bash
cp .env.example .env
npm test
npm start
```

Set secrets only in the server's secret manager; never commit `.env` or bot tokens. Polling is clamped to at least 30 seconds. Telegram delivery uses the Bot API and the configured channel ID. Verify the bot's channel posting permission with a private/test post before enabling production delivery.
