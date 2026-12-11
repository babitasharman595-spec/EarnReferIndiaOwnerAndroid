-- Preview-only schema proposal for Telegram-based sign-in.
-- NOT APPLIED to Supabase. Apply only after the Owner approves the identity mapping.
create table if not exists public.telegram_login_identities (
  id uuid primary key default gen_random_uuid(),
  telegram_user_id bigint not null,
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner', 'customer', 'worker')),
  is_active boolean not null default true,
  linked_at timestamptz not null default now(),
  linked_by uuid references auth.users(id),
  constraint telegram_login_identity_per_role unique (telegram_user_id, role),
  constraint auth_login_identity_per_role unique (auth_user_id, role)
);

create index if not exists telegram_login_identities_auth_user_idx
  on public.telegram_login_identities (auth_user_id);

alter table public.telegram_login_identities enable row level security;

-- No anon/authenticated policies are intentionally created.
-- Only the server-side Supabase service-role key may read this mapping.
comment on table public.telegram_login_identities is
  'Maps verified Telegram user IDs to existing Supabase Auth accounts and panel roles. Server-only access.';
