# BDG_MASTER_ENGINE handover

## Engine composition
- Main engine: Node.js, `src/index.mjs`.
- Java controller: `java/src/main/java/com/earnreferindia/bdg/BdgEngine.java`; launches the Node process and forwards logs.
- Termux runner: `termux-start.sh`; runs tests, loads local `.env`, checks required gates, then starts Node.
- Telegram routing: Win Go 30s -> `@Earn_Refer_India`; Win Go 1Min -> `@EarnReferIndiaOffers63`.
- Support: `@ONLINEWORKSuppor`.

## Run in Termux
1. Install Node.js 20+ and a JDK.
2. Put this folder at `$HOME/BDG_MASTER_ENGINE`.
3. Copy `.env.example` to `.env` and fill only verified values. Never commit `.env`.
4. Run `bash termux-start.sh`.

## Important unresolved inputs
The owner handover did not include an official public result-feed URL or API documentation. The three website homepages are not themselves proof of a public result API. Until the exact public endpoint and its response format are independently verified, keep `BDG_SOURCE_VERIFIED=false` and do not publish any result as verified.

The bot token must be placed in local Termux environment secrets and the bot must have posting permission in both channels. Durable duplicate protection and Miss Rozi service credentials/endpoint are also not supplied; these are not represented as connected.

This handover is a combined source-code package, not evidence that a Termux process is currently running on the owner's phone.

## Owner-supplied BDG site lead (2026-12-19)

The owner supplied the BDG registration/invitation URL on the domain `bdgwin91.com`. This is an invitation/registration route containing a personal invitation code, not a documented results/history API endpoint and not the owner's prediction board URL. Treat the domain as an unverified site lead only. Do not scrape authenticated pages, reuse the invitation code in public messages, infer API paths, or set it as `BDG_RESULTS_FEED_URL` or `BDG_BOARD_URL` without a documented and technically verified public contract and the owner's board URL.

## Runtime wiring audit (2026-12-19)

A read-only source inspection confirms that `src/index.mjs` starts only `createMonitor(...).run(...)` for declared-result polling. It does not import or instantiate `createPredictionPipeline`, does not provide the required `historyProvider` or `periodProvider`, and does not start the independent 30-second/1-minute prediction schedulers. Therefore the prediction engine is currently library/test code, not a running production pipeline. The result monitor also remains gated by a configured HTTPS feed, explicit source verification, and Telegram settings. Do not describe predictions as live or enable posting until provider integration, durable idempotency, evaluation storage, and owner-approved runtime configuration are verified.
