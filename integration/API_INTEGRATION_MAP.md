# API Integration Map — EarnReferIndia

Current database/API system of record: Supabase project `ravksityhiteskvmwqmf` (EarnReferIndia).

## Confirmed Edge Function: owner-task-handover
- Requires an Owner JWT in `Authorization: Bearer <access_token>`.
- Function checks Supabase Auth and `app_metadata.role == owner`.
- GET `/functions/v1/owner-task-handover` returns tasks, handoff logs and agent roles.
- POST accepts `{"task_id":123,"to_agent":"claude","message":"..." }` and calls `handoff_agent_task`.

## Confirmed Edge Function: market-connector-control
- Requires a valid Owner JWT and `profiles.role == owner`.
- GET returns connector profiles and heartbeats.
- POST queues START_ALL, STOP_ALL, START_PROFILE, STOP_PROFILE or REPORT_ALL. HTTP 202 means queued; a separate connector worker must process the command.

## Client security
Use the public anon/publishable key plus the current signed-in Owner access token. Never put the Supabase service-role key, Telegram bot token, webhook secret, password or signing key in a client, APK, source repository or chat. The two Edge Functions are not a complete API gateway for all panel workflows.
