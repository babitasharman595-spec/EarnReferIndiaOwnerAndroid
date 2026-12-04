# EarnReferIndia Integration Backup and Recovery

## Backup contents

Keep versioned copies of:
- Channel registry and channel-purpose mappings.
- Bot environment-variable names (never secret values).
- Owner, Worker, and Customer API contracts.
- Database schema migrations and deployment configuration.
- Test fixtures with synthetic data only.
- Release notes, commit identifiers, and rollback instructions.

## Recovery sequence

1. Pause outbound posting from the Owner Panel.
2. Restore the last known-good source revision in a non-production branch.
3. Restore database schema and durable job state from the approved backup.
4. Re-enter bot tokens through the secret manager; never restore them from source control.
5. Verify webhook secret validation and bot identity.
6. Run channel membership and posting-permission checks.
7. Send one Owner-approved test message to a designated test destination.
8. Re-enable scheduled posting only after the Owner approves the test report.

## Reserved extension points

- Additional Telegram channels: add a verified record to `channels.json`.
- Additional bots: add a server-side secret reference and explicit routing policy.
- New panel actions: add an authenticated API contract and role permission.
- Additional automation: add a queued, idempotent job with retry limits and audit logging.

This backup document is a recovery plan, not a claim that backups or production recovery have already been executed.
