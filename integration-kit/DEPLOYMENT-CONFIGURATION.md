# EarnReferIndia Unified Panel Integration Kit

## Delivered source
- `api/panel/[...path].js`: authenticated server-side proxy to the existing backend.
- `api/ai/[...path].js`: authenticated server-side AI task proxy.
- `integration-kit/java/`: Java/JVM client shared by Android panels.
- `web/index.html`: Chrome-friendly panel launcher.

## Required server-side environment
Configure these values in the Vercel project settings (never in source or an APK):
- `EARNREFER_BACKEND_URL`: HTTPS base URL of the existing authenticated application backend.
- `EARNREFER_AI_BACKEND_URL`: optional HTTPS base URL for the AI task service; if absent, the shared backend URL is used.

The backend must validate the bearer token on every request, enforce Owner/Customer/Worker role permissions, scope records to the authenticated user, audit destructive operations, and return JSON. The proxy intentionally does not trust browser-supplied role names.

## Backend routes expected
- `/v1/auth/*`
- `/v1/owner/*`
- `/v1/customer/*`
- `/v1/worker/*`
- `/v1/reports/*`
- `/v1/ai/tasks` and `/v1/ai/tasks/{taskId}`

## Owner identity
The project handover record identifies the intended Owner email as `babitasharman595@gmail.com`. This source does not reset credentials or create a login session. Keep the existing account and use its existing password/OTP flow. Never commit credentials.

## AI safeguards
AI feature execution is server-side. Fraud detection may flag only; suspension, deletion, rejection, commission changes, and public broadcasts require explicit Owner authorization and an audit record. Provider API keys must be stored only in the server secret manager.

## Chrome
The static launcher is `web/index.html`. After a Vercel project is configured with this repository and the `web` directory as its static output (or copied into the existing frontend root), it can be opened in Chrome. Existing production project roots and backend source must be linked before claiming this kit is live.

## Important boundary
This kit supplies shared integration code and an entry-point UI. It cannot manufacture the unavailable existing database, authentication provider, AI provider credentials, Telegram bot tokens, or APK signing key. Connect those existing services through the documented server-side interfaces; do not replace the existing production data store.
