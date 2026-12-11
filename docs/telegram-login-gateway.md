# EarnReferIndia Telegram Login Gateway (Preview)

This branch adds a shared Telegram sign-in gateway for Owner, Customer, and Worker panels.

## Sign-in flow

1. Customer and Worker login pages send the user to the shared Owner gateway with a requested panel role and a role-matched return URL. In Preview, the links stay on the isolated Preview deployment.
2. The Telegram Login Widget is rendered only on the shared gateway domain (the domain registered with BotFather).
3. The gateway sends Telegram's signed login payload to `POST /api/auth/telegram/verify`.
4. The API validates Telegram's HMAC signature and freshness (maximum age: five minutes).
5. The API looks up exactly one active `telegram_login_identities` row for the Telegram ID and requested role.
6. The linked Supabase Auth user and matching `profiles.role` are checked.
7. Supabase Admin generates a one-time magic link, redirected to the allowlisted panel origin. The existing panel session boot and role checks remain in place.

## Preview configuration required

Set these as server-side Preview environment variables on the shared gateway project only:

- `TELEGRAM_BOT_TOKEN`: existing bot token; never expose it in browser code.
- `SUPABASE_URL`: the existing Supabase project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase service-role key; server-side only.
- `TELEGRAM_LOGIN_GATEWAY_ORIGINS`: comma-separated exact gateway origins allowed to call the API.
- `TELEGRAM_LOGIN_RETURN_ORIGINS`: comma-separated exact Owner, Customer, and Worker panel origins allowed as magic-link destinations.

The Supabase Auth URL configuration must allow the exact panel redirect URLs. Register only the shared Owner gateway domain for the Telegram Login Widget with BotFather. Allow the exact panel return URLs in Supabase Auth. Do not put bot tokens or service-role keys in HTML or Android assets.

## Database prerequisite

The SQL proposal at `supabase/preview/telegram_login_identities.sql` creates a server-only mapping from Telegram user ID + panel role to an existing Supabase Auth user. It is **not applied**. Each Owner, Customer, and Worker must be explicitly linked to their own existing account before Telegram sign-in can succeed. Do not auto-link accounts by username, display name, or an unverified email address.

## Boundaries

- This is Preview-only code. No Production deployment, production secrets, or database migration has been changed.
- Existing email/password login remains as fallback.
- The API never creates a new Auth account and never changes a profile role.
- Telegram identity must be freshly signed by the configured bot. The server-side mapping and profile role must both match.
