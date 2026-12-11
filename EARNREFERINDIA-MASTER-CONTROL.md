# EarnReferIndia — Master Control File

**Repository:** https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid  
**Branch:** main  
**Purpose:** Single starting point for project status, panel links, Telegram channel setup, and verification work. Update this file as the project progresses; detailed implementation remains in the linked source files.

## Canonical working files

- Telegram channel registry: [integrations/telegram/channels.json](https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/blob/main/integrations/telegram/channels.json)
- Telegram and panel integration contract: [integrations/telegram/PANEL-INTEGRATION-CONTRACT.md](https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/blob/main/integrations/telegram/PANEL-INTEGRATION-CONTRACT.md)
- Telegram relay source: [telegram-bridge/api/telegram-relay.js](https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/blob/main/telegram-bridge/api/telegram-relay.js)

## Panel entry points

- Owner Panel: https://earnreferindia-owner-control-panel.vercel.app/
- Customer Panel: https://earnreferindia-customer-portal.vercel.app/
- Worker Panel: https://earnreferindia-worker-portal.vercel.app/

The three web entry points previously returned HTTP 200 for their login pages. This confirms page availability only; it does not confirm successful login or database operations.

## Telegram verification status — 11 December 2026

- The registry currently contains 8 entries: 5 Phase-1 entries and 3 deferred/legacy entries.
- All five Phase-1 entries are marked as awaiting Telegram permission testing.
- The registry setting `auto_post_default` was changed to `true` on 11 December 2026 as requested. This enables the default setting in the registry; it does not by itself prove that live Telegram delivery is working.
- Owner Preview `/api/telegram-relay` still returns HTTP 404. The separate Bot Webhook project returns HTTP 200 at its root and at `/api/telegram-relay`, but currently responds with a generic webhook health message rather than the relay readiness response. The actual channel posting route still needs to be connected.
- No Telegram test message has been sent and no channel has yet been confirmed as receiving a test post. Do not mark channels active/verified until a real message is received.
- The `@EarnReferIndiaUpdates` entry needs destination confirmation before broadcasting because its intended project/channel ownership has previously been unclear.

## Test message to use after the relay is working

**EarnReferIndia — Channel Connection Test**

यह चैनल कनेक्शन जाँचने के लिए टेस्ट संदेश है। कृपया इसे अभी केवल टेस्टिंग संदेश मानें। कनेक्शन की पुष्टि के बाद ही चैनल को आगे की सेटिंग में शामिल किया जाएगा।

## Working rule

Record each channel as **Pending**, **Message received**, or **Not received** only after an actual delivery check. Do not mark a channel verified from configuration alone. Pin the confirmed test message in each verified channel before proceeding with its final channel setup.

## Customer Panel recovery — 11 December 2026

- Customer Panel production was redeployed from the latest READY preview build into the production target.
- New production deployment: `dpl_9b6qXuhc4aH3QeFkLaRFuzucyTLD` (READY).
- Both production aliases are assigned: `earnreferindia-customer-portal.vercel.app` and `earnreferindia-customer-portal-earn-refer-india.vercel.app`.
- The production URL and deployment URL both returned HTTP 200 after deployment.
- This confirms the page is deployed and reachable. Customer credentials, profile-to-auth linkage, and the post-login dashboard still require a real account sign-in test; no credentials were accessed or changed.
