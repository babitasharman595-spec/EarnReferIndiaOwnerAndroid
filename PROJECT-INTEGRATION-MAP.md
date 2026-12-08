# EarnReferIndia Project Integration Map

This inventory records the Vercel projects visible in the connected EarnReferIndia team and the single GitHub repository currently accessible to this workspace. It is a planning and verification map, not evidence that the projects are already linked or deployed.

## Connected GitHub source

- Repository: `babitasharman595-spec/EarnReferIndiaOwnerAndroid`
- Default branch: `main`
- Working branch: `telegram-multi-bot-hub-2026-12-04`
- GitHub account access: repository admin/push permission is available.
- The repository default branch currently contains only a minimal README. The working branch contains the integration source modules.

## Vercel project inventory

| Vercel project | Intended responsibility | Integration status |
|---|---|---|
| `earnreferindia-owner-control-panel` | Owner administration and approvals | Project exists; Git link and source tree not verified |
| `earnrefer-channel-poster` | Telegram channel posting | Project exists; bot credentials and runtime integration not verified |
| `earnreferindia-project-handoff` | Project handoff and coordination | Project exists; source integration not verified |
| `earnreferindia-customer-portal` | Customer panel | Project exists; source integration not verified |
| `earnreferindia-bot-webhook` | Telegram webhook processing | Project exists; webhook runtime not verified |
| `earnreferindia-apk-downloads` | APK distribution | Project exists; APK artifact/build not verified |
| `earnreferindia-register` | Registration | Project exists; source integration not verified |
| `earnreferindia-worker-portal` | Worker panel | Project exists; source integration not verified |
| `earnreferindia-report` | Reporting | Project exists; source integration not verified |

The team also contains a `sandbox-desktops` utility project, which is not an EarnReferIndia product panel.

## Shared Java modules added to the working branch

- `ai-core/`: AI provider boundary, task coordinator, audit hooks, approved feature registry, and secure source backup utility.
- `panel-core/`: role policy and Owner, Worker, and Customer service boundaries.
- `integrations/telegram/java/`: Telegram API client, webhook secret guard, and purpose-based channel routing policy.
- `integrations/telegram/channels.json`: channel registry with unverified destinations explicitly marked.
- `scripts/telegram-hub/`: Node.js hub, secure environment template, and English operating documentation.

## Required integration sequence

1. Connect each existing Vercel project to its correct source repository and root directory; do not attach the same root to unrelated applications.
2. Inspect the existing source and deployment before changing project settings.
3. Integrate shared Java services through the backend boundary; Android APKs must never contain bot or AI secrets.
4. Connect AI through the approved server-side gateway and record model/provider configuration without committing credentials.
5. Wire the Telegram webhook, durable queue, idempotency store, and channel-specific authorization.
6. Integrate Owner, Worker, and Customer routes with the existing authentication and database implementation.
7. Run unit tests, build checks, preview deployment checks, Telegram permission checks, and end-to-end role tests.
8. Promote to production only after the preview and data-integrity checks pass.

## Explicit safety invariants

- Existing user data and working application features must be preserved.
- AI fraud detection may flag only; Owner review is mandatory for suspend, delete, or reject decisions.
- Owner authorization is required for destructive operations, broad broadcasts, commission changes, and credential issuance.
- Customer and Worker data must be scoped to the authenticated record owner.
- Auto-post and broad broadcast remain disabled until the Owner enables them after verified bot permissions and successful tests.
- Never commit API keys, bot tokens, private invite links, signing keys, or user passwords.
