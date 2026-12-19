# EarnReferIndia BDG Public Result Bridge

Isolated module for relaying only already-declared public Win Go results. It does not predict outcomes, create betting signals, place bets, log in to BDG, or bypass access controls.

## Telegram routing and message format

- Win Go 30s → `@Earn_Refer_India`
- Win Go 1Min → `@EarnReferIndiaOffers63`
- Every result message ends with `Telegram Support: @ONLINEWORKSuppor`.
- Unsupported periods are rejected; no deposit, withdrawal, payment, or betting controls are included.

## Current safety state

- Engine source is in the feature branch; it is not deployed or running.
- No official, publicly accessible BDG result-feed endpoint has been technically verified.
- `BDG_SOURCE_VERIFIED=false` and `BDG_AUTO_POST=false` remain the safe defaults.
- The monitor supports an `onStatus` callback for a separate reporting/monitoring component (including a future Miss Rozi integration); this does not mean an external Miss Rozi service is connected.
- In-memory duplicate protection is for local tests only. Production requires a durable idempotency store before auto-posting.
- Configure secrets only in a secure server/Termux environment; never commit `.env` or bot tokens.

## Owner prediction board link

Set `BDG_BOARD_URL` to the owner's HTTPS board URL in the private runtime `.env` file. When configured, experimental prediction drafts append an **Open our board** link. Leave it blank until the owner supplies and approves the exact URL. Do not put credentials or access tokens in this URL.

## Expected public feed contract

Only after verification, the feed adapter must return JSON like:

```json
{
  "game": "Win Go 30s",
  "period": "period-id",
  "result": "officially-declared-result",
  "declaredAt": "2026-12-17T10:00:00Z",
  "sourceUrl": "https://same-allowlisted-host/path"
}
```

This is an adapter contract, not a claim that BDG exposes this API. Do not infer results from timers, prediction posts, third-party Telegram channels, or undocumented/private endpoints.

## Termux / Node.js

```bash
npm test
npm start
```

Polling is clamped to at least 30 seconds. Delivery remains blocked until the official source, secure secrets, durable deduplication, and Telegram channel permissions are verified.
