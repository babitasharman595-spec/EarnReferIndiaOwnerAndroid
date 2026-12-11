# EarnReferIndia AI Preview Execution

## Scope
Preview-only synchronous first execution path. It does not create a durable background worker, alter Supabase schema/RLS, change webhooks, send Telegram messages, deploy to Production, or move money.

## Request
POST /api/ai/execute
Authorization: Bearer <Supabase access token>
Content-Type: application/json

{
  "featureId": "AI_WORK_CENTER",
  "prompt": "आज के pending कार्यों का सारांश तैयार करें",
  "language": "hi"
}

## Required Preview environment configuration
- SUPABASE_URL: existing Supabase project URL.
- SUPABASE_ANON_KEY: existing publishable/anon key used for Auth user verification.
- AI_GATEWAY_MODEL: exact provider/model ID selected from the live AI Gateway model catalog.
- AI_GATEWAY_API_KEY: Gateway key, OR use VERCEL_OIDC_TOKEN where the Vercel deployment provides it.
- EARNREFER_AI_ENABLED_FEATURES: comma-separated allow-list of features that may be activated only after explicit Owner approval for Preview. This is an environment-level gate, not yet a dashboard toggle. Empty/missing means every feature stays disabled.

Never commit credentials or paste them into chat. Configure them only through the approved Preview secret/environment manager. No paid Gateway key or budget is created by this code.

## Security behavior
- Production requests are rejected (preview_only).
- Supabase Auth validates the bearer token; role is read only from trusted app_metadata.
- Feature IDs and role access are allow-listed; prompt length is capped at 4,000 characters.
- Features are disabled by default and must be explicitly allow-listed.
- Fraud analysis is advisory/flag-only. The API cannot delete, suspend, reject, pay, message, or deploy.
- Provider credentials remain server-side; responses are no-store.

## Verification
Run: node --test tests/ai-preview/*.test.mjs

Passing tests verify policy and mocked request flow only. They do not prove live Supabase, AI Gateway, Owner login, voice recognition, or deployed Preview operation.
