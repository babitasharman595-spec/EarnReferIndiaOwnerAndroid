# Gemini Customer Panel — Source Context
Date: 2026-12-10
Assigned branch: `handoff/gemini-customer-panel-2026-12-10`

## Exact baseline files
- `panels/customer/index.html` blob SHA: `f67b8bdd14c33d8f37ca3534da6ce38fd36e4890`
- `panels/customer/app.js` blob SHA: `4d23badb5b23347d1ddf4d2ad36a8dc1a0b2cef3`
- HTML: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/blob/handoff/gemini-customer-panel-2026-12-10/panels/customer/index.html
- JS: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/blob/handoff/gemini-customer-panel-2026-12-10/panels/customer/app.js

## Critical wiring fact
The deployed Customer HTML currently contains the full inline JavaScript. app.js is an extracted mirror and is NOT loaded by index.html as an external script. Editing app.js alone will not change the live HTML. Keep both synchronized or deliberately refactor the HTML script reference and test it. Preserve the original baseline in git history.

## Existing behavior
- Supabase JS v2 from jsDelivr CDN; project URL https://ravksityhiteskvmwqmf.supabase.co.
- Frontend uses the existing Supabase publishable/anon key. Never replace it with service-role credentials.
- ROLE is customer. Login uses signInWithPassword.
- After auth, code checks profiles.id equals auth user id and profiles.role equals customer.
- Customer profile is queried by customers.auth_user_id equals auth user id.
- Current UI has My Overview, My Profile, My Leads, My Commissions. Login currently has only email/password.
- count(table, filters) and getRows(table, filters) are the current shared read helpers.
- Customer profile query does not currently filter deleted_at.

## Missing evidence / constraints
- Repository tree has no Customer-specific auth helper, schema/migration directory, root or Customer package.json, or JS test directory.
- Existing integration-tests/src/test/java/in/earnreferindia/IntegrationSmokeTest.java is a Java smoke test, not a Customer browser test.
- Do not assume customers.deleted_at exists. Verify schema first; if unavailable, report the blocker rather than adding a failing filter.
- Do not invent registration provisioning, Google OAuth configuration, guest privileges, schema columns or redirect URLs.
- Guest must be public/limited, have no authenticated session, no protected data reads and no Owner/Worker role.
- Do not touch Worker, Owner, AI, Telegram, Java, Gradle or main. No production deployment or schema/policy write.

## Work requested
1. Preserve the current Customer panel behavior.
2. Add Welcome/Login/Register/Google/Later-or-Guest only using verified existing auth and provisioning configuration.
3. Keep guest strictly unprivileged.
4. Filter soft-deleted Customer rows from applicable lists, searches and counts only after confirming the schema column exists.
5. Add directly related tests using the existing available setup; do not introduce a framework without approval.
6. Return branch, commit SHA, changed paths, exact test commands/output, blockers and PR URL.

Reference master requirements: https://github.com/babitasharman595-spec/EarnReferIndiaOwnerAndroid/blob/backup/pre-final-source-2026-12-10/docs/EARNREFERINDIA_MASTER_UPDATE_AND_DELIVERY_REGISTER_2026-12-05.md

## Exact source is available in the two linked repository files above. Use those files as the baseline; do not reconstruct them from memory.