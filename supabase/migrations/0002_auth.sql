-- TrustLink auth schema: wallet challenges + sessions (F01, PR-01)
-- All auth tables are service-context only: the API manages them without
-- app.user_id (pre-auth or internal). Users never read/write them directly.

create table auth_challenges (
  id             uuid primary key default gen_random_uuid(),
  wallet_address text not null,
  network        text not null default 'devnet',
  nonce          text not null unique,
  message        text not null,
  expires_at     timestamptz not null,
  consumed_at    timestamptz,
  created_at     timestamptz not null default now()
);
create index auth_challenges_address_idx on auth_challenges (wallet_address, created_at desc);

create table sessions (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references profiles(id) on delete cascade,
  token_hash   text not null unique,          -- sha256 hex of bearer token
  user_agent   text,
  created_at   timestamptz not null default now(),
  expires_at   timestamptz not null,
  last_seen_at timestamptz,
  revoked_at   timestamptz
);
create index sessions_user_idx on sessions (user_id);

alter table auth_challenges enable row level security;
alter table sessions        enable row level security;

-- Challenges: anyone may request one (rate-limited at API layer);
-- consumption is service-only.
create policy auth_challenges_insert on auth_challenges
  for insert with check (true);
create policy auth_challenges_service_read on auth_challenges
  for select using (app_current_user_id() is null);
create policy auth_challenges_service_update on auth_challenges
  for update using (app_current_user_id() is null)
  with check (app_current_user_id() is null);

-- Sessions: fully service-managed; no user-context access at all.
create policy sessions_service_insert on sessions
  for insert with check (app_current_user_id() is null);
create policy sessions_service_read on sessions
  for select using (app_current_user_id() is null);
create policy sessions_service_update on sessions
  for update using (app_current_user_id() is null)
  with check (app_current_user_id() is null);
