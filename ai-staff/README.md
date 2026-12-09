# EarnReferIndia Central AI Staff Workspace

This folder is the single coordination box for the existing Owner, Customer, and Worker source panels and the approved AI staff roster. It references the existing panel files in place; it does not move, rename, overwrite, or delete the original source.

## Included source panels

- Owner: `panels/owner/index.html` and `panels/owner/app.mjs`
- Customer: `panels/customer/index.html` and `panels/customer/app.js`
- Worker: `panels/worker/index.html` and `panels/worker/app.js`

## AI staff

The shared registry contains all 20 Owner-approved AI roles. The registry is not a claim that all agents are already running. Runtime execution is fail-closed until the existing authenticated session is available and the server-side AI provider is configured.

## Activation blockers found during read-only inspection

- The AI task UI calls `POST /api/ai/tasks`.
- The API gateway forwards to `EARNREFER_AI_BACKEND_URL` (or legacy `EARNREFER_BACKEND_URL`).
- The connected Vercel Owner Control Panel currently has no such AI backend variable; its only visible project variable is an empty `OWNER_PANEL_API_SECRET` reserved for future service-to-service access.
- The AI backend/provider and authenticated task persistence therefore cannot be truthfully marked active.
- No provider key or backend URL was invented or written.

## Safety

- Fraud/duplicate analysis may flag only; a human Owner decides.
- Telegram alerts remain drafts; no public or automatic sending.
- Training remains inactive until Owner enables it and privacy/retention settings are approved.
- No user deletion, database/schema/RLS/Auth write, production deployment, paid activation, secret change, or main-branch merge is included in this source update.
