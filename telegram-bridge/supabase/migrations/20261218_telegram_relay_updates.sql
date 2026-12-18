-- Additive, not applied automatically. Apply only after Owner approval.
create table if not exists public.telegram_relay_updates (
  update_id bigint primary key,
  source_chat_id text not null,
  source_message_id bigint not null,
  destination_chat_id text not null,
  status text not null check (status in ('processing','sent','failed')),
  telegram_message_id bigint,
  created_at timestamptz not null default now(),
  forwarded_at timestamptz
);
alter table public.telegram_relay_updates enable row level security;
-- No client policies: server-side service-role access only.
