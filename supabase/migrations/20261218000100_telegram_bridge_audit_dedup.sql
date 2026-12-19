-- EarnReferIndia Telegram bridge durable idempotency + audit sink.
-- Migration source only: do not apply to production without Owner approval.

create schema if not exists private;

create table if not exists private.telegram_deduplication_store (
    dedup_key text primary key,
    status text not null default 'LOCKED'
        check (status in ('LOCKED', 'COMPLETED')),
    audit_sink_failed boolean not null default false,
    locked_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    completed_at timestamptz
);

create table if not exists private.telegram_channel_audit_sink (
    id bigint generated always as identity primary key,
    dedup_key text not null
        references private.telegram_deduplication_store(dedup_key),
    channel text not null,
    dispatch_status text not null,
    message_id text,
    error_code text,
    created_at timestamptz not null default now()
);

create index if not exists telegram_channel_audit_sink_dedup_idx
    on private.telegram_channel_audit_sink(dedup_key);

alter table private.telegram_deduplication_store enable row level security;
alter table private.telegram_deduplication_store force row level security;
alter table private.telegram_channel_audit_sink enable row level security;
alter table private.telegram_channel_audit_sink force row level security;

revoke all on schema private from public, anon, authenticated;
revoke all on all tables in schema private from public, anon, authenticated;
grant usage on schema private to service_role;
grant select, insert, update on
    private.telegram_deduplication_store,
    private.telegram_channel_audit_sink
to service_role;
grant usage, select on all sequences in schema private to service_role;

-- No anon/authenticated policies are created. Access is server-side only.
