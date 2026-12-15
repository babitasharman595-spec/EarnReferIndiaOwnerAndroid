# EarnReferIndia — One-Time Cloud Evidence Request
This is a read-only evidence request. Return one consolidated report; do not make changes.

## Vercel
For each existing EarnReferIndia project: project name/ID, linked Git repository and branch (if configured), root directory, framework/build command/output directory, latest deployment ID/status/target/commit, runtime error summary, and names (not values) of relevant environment variables. Never reveal secret values.

## Supabase
Return current project reference/name and read-only inventory of schemas, tables, columns, primary/foreign keys, indexes, RLS enabled status, policies, views, RPC/functions, Edge Functions, Storage buckets/policies, Auth providers and relevant security settings. Include migration history. Do not run SQL writes, migrations, policy changes, auth changes or data mutations. Do not return user personal data or secret values.

## Telegram
For the five official EarnReferIndia channels only: configured channel identifiers, bot membership and permission status, webhook configured/status summary, allowed update types, and current routing configuration. Do not send messages, change webhook, expose tokens, or include personal channels.

## Android / Firebase
Return application/package IDs, Gradle/AGP/JDK/SDK versions, Firebase project identity and enabled product names, notification configuration status, signing configuration presence (never signing key material), and latest build artifact metadata/checksums.

## GitHub
Return default branch SHA, all active branches, open PRs with base/head SHA and changed-file list, latest CI results, workflow artifacts and expiry, and repository tree inventory. Do not merge PRs or alter main.

## Output
One report with sections: VERIFIED, MISSING, CONFLICTS, NEEDS OWNER APPROVAL, and SAFE NEXT ACTIONS. No credentials, tokens, passwords, OTPs, private customer/worker data, or key material.
