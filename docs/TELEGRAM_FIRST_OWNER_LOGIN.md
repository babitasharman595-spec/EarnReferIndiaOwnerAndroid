# Telegram-first Owner Login — setup notes

## What this change does
- Adds a Telegram-first sign-in button using Supabase Custom OIDC provider identifier `custom:telegram`.
- Adds a one-time `Connect Telegram` action while an already authenticated Owner session is open.
- Preserves the current Owner role checks (`app_metadata.role === "owner"` and `profiles.role === "owner"`).
- Keeps email/password as a temporary recovery and first-link fallback. Do not remove it until Telegram linking and fresh Telegram-only sign-in have passed Preview tests.

## Required provider setup (not performed by this code change)
1. In Telegram, open @BotFather → select the EarnReferIndia bot → Login Widget. Register the Owner Preview origin and the Supabase Auth callback URL shown when creating the Supabase custom provider. Obtain the Telegram Login Client ID and Client Secret.
2. In Supabase Dashboard → Authentication → Sign In / Providers (Custom OAuth Providers) → New Provider → Auto-discovery (OIDC), configure:
   - Identifier: `custom:telegram`
   - Issuer: `https://oauth.telegram.org`
   - Client ID / Client Secret: values from @BotFather
   - Scopes: `openid profile`
   - Email optional: enabled
   - PKCE: enabled (default)
3. Copy the exact callback URL shown by Supabase into the allowed redirect URLs in @BotFather. Also allow the Owner Preview origin. Never paste the Client Secret or Bot Token into GitHub, chat, source files, or a browser field.
4. Deploy only to Preview and test:
   - Existing Owner logs in with current method once.
   - Owner selects Connect Telegram and approves the Telegram prompt.
   - After redirect, Owner is still authorized and the Telegram identity appears linked to the same Supabase user.
   - Sign out, then use Continue with Telegram in a fresh session; verify the same Owner profile and dashboard open.
   - Verify a non-Owner Telegram identity is denied.
5. Only after all tests pass and the Owner explicitly approves a later change may email/password be removed from the user-facing login. Keep a secure recovery path.

## Important constraints
- Telegram username or display name is not an identity key. The verified OIDC subject (`sub`) is the stable identity.
- Telegram Login is separate from the existing Telegram Bot API token. Bot token does not replace the Login Client ID / Client Secret.
- This UI change alone does not activate Telegram Login. Provider setup and Preview verification are required.
- Do not change Production, existing Supabase Auth users, RLS, or service-role secrets as part of this step.
