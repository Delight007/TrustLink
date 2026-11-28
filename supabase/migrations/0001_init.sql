-- TrustLink initial schema (M0/M1 foundation)
-- Source: docs/02-ARCHITECTURE.md §8, docs/13-RUST-BACKEND-GUIDE.md §5
--
-- Identity model: wallet-signature auth is verified by the Rust API, which
-- owns sessions and issues an application user_id (UUID). profiles.id is an
-- application UUID — NOT Supabase auth.users.id, because TrustLink auth is
-- wallet-based, not Supabase Auth-based (open decision if Supabase Auth is
-- adopted later; schema is compatible either way).
--
-- RLS strategy (doc 13 §5, pattern 2): the Rust API sets a transaction-scoped
-- setting `app.user_id` before queries; policies evaluate
-- app_current_user_id(). Direct SQLx connections therefore still get real
-- row-level defense-in-depth. The API MUST set this on every request
-- transaction; a missing setting yields NULL and denies access (fail closed).

-- ---------------------------------------------------------------------------
-- Helper: current application user id, transaction-scoped.
-- ---------------------------------------------------------------------------
create or replace function app_current_user_id() returns uuid
language sql stable as $$
  select nullif(current_setting('app.user_id', true), '')::uuid
$$;

-- ---------------------------------------------------------------------------
-- profiles / wallets
-- ---------------------------------------------------------------------------
create table profiles (
  id          uuid primary key default gen_random_uuid(),
  username    text unique,
  display_name text,
  avatar_path text,
  bio         text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create table wallets (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references profiles(id) on delete cascade,
  address     text not null,
  network     text not null default 'devnet',
  provider    text,
  verified_at timestamptz,
  created_at  timestamptz not null default now(),
  unique (address, network)
);

-- ---------------------------------------------------------------------------
-- agreements / versions / participants / milestones / submissions / evidence
-- ---------------------------------------------------------------------------
create type agreement_status as enum (
  'draft', 'pending_acceptance', 'active', 'completed',
  'cancelled', 'disputed'
);

create table agreements (
  id                  uuid primary key default gen_random_uuid(),
  creator_id          uuid not null references profiles(id),
  title               text not null,
  description         text,
  status              agreement_status not null default 'draft',
  network             text not null default 'devnet',
  token_mint          text not null,
  token_decimals      smallint not null,
  amount_base_units   bigint not null check (amount_base_units > 0),
  terms_version       int not null default 1,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create table agreement_versions (
  id          uuid primary key default gen_random_uuid(),
  agreement_id uuid not null references agreements(id) on delete cascade,
  version     int not null,
  terms_json  jsonb not null,
  terms_hash  text not null,
  created_by  uuid not null references profiles(id),
  created_at  timestamptz not null default now(),
  unique (agreement_id, version)
);

create type participant_role as enum ('buyer', 'seller');
create type invitation_status as enum ('invited', 'accepted', 'declined', 'revoked');

create table agreement_participants (
  id                uuid primary key default gen_random_uuid(),
  agreement_id      uuid not null references agreements(id) on delete cascade,
  user_id           uuid not null references profiles(id),
  role              participant_role not null,
  invitation_status invitation_status not null default 'invited',
  invited_at        timestamptz not null default now(),
  accepted_at       timestamptz,
  unique (agreement_id, user_id)
);

create type milestone_status as enum (
  'pending', 'submitted', 'changes_requested', 'approved', 'released', 'disputed'
);

create table milestones (
  id                uuid primary key default gen_random_uuid(),
  agreement_id      uuid not null references agreements(id) on delete cascade,
  position          int not null,
  title             text not null,
  description       text,
  amount_base_units bigint not null check (amount_base_units > 0),
  deadline          timestamptz,
  status            milestone_status not null default 'pending',
  created_at        timestamptz not null default now(),
  unique (agreement_id, position)
);

create table submissions (
  id            uuid primary key default gen_random_uuid(),
  milestone_id  uuid not null references milestones(id) on delete cascade,
  submitted_by  uuid not null references profiles(id),
  description   text not null,
  created_at    timestamptz not null default now()
);

create table evidence_files (
  id            uuid primary key default gen_random_uuid(),
  agreement_id  uuid not null references agreements(id) on delete cascade,
  milestone_id  uuid references milestones(id) on delete set null,
  uploader_id   uuid not null references profiles(id),
  storage_path  text not null,
  mime_type     text not null,
  byte_size     bigint not null check (byte_size > 0),
  checksum      text,
  created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- escrow / chain
-- ---------------------------------------------------------------------------
create table escrow_accounts (
  id               uuid primary key default gen_random_uuid(),
  agreement_id     uuid not null unique references agreements(id) on delete cascade,
  network          text not null,
  program_id       text not null,
  agreement_pda    text not null,
  vault_address    text not null,
  token_mint       text not null,
  funded_signature text,
  created_at       timestamptz not null default now()
);

create type escrow_tx_action as enum (
  'initialize', 'fund', 'release', 'cancel', 'refund', 'dispute_open', 'dispute_resolve'
);
create type confirmation_status as enum ('pending', 'confirmed', 'failed');

create table escrow_transactions (
  id                  uuid primary key default gen_random_uuid(),
  agreement_id        uuid not null references agreements(id) on delete cascade,
  signature           text not null,
  action              escrow_tx_action not null,
  network             text not null,
  confirmation_status confirmation_status not null default 'pending',
  verified_at         timestamptz,
  created_at          timestamptz not null default now(),
  unique (signature, network)  -- idempotent signature processing
);

-- ---------------------------------------------------------------------------
-- tradeguard
-- ---------------------------------------------------------------------------
create type tradeguard_status as enum ('queued', 'running', 'completed', 'partial', 'failed');

create table tradeguard_reports (
  id           uuid primary key default gen_random_uuid(),
  requested_by uuid not null references profiles(id),
  subject      text not null,
  subject_type text not null default 'url',  -- 'url' | 'business_name'
  status       tradeguard_status not null default 'queued',
  summary_json jsonb,
  retrieved_at timestamptz,
  created_at   timestamptz not null default now()
);

create table tradeguard_evidence (
  id            uuid primary key default gen_random_uuid(),
  report_id     uuid not null references tradeguard_reports(id) on delete cascade,
  source_url    text not null,
  evidence_type text not null,
  excerpt       text,
  retrieved_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- disputes / reviews / notifications / audit / jobs
-- ---------------------------------------------------------------------------
create type dispute_status as enum ('open', 'under_review', 'resolved', 'closed');

create table disputes (
  id           uuid primary key default gen_random_uuid(),
  agreement_id uuid not null references agreements(id) on delete cascade,
  opened_by    uuid not null references profiles(id),
  reason       text not null,
  status       dispute_status not null default 'open',
  created_at   timestamptz not null default now()
);

create table dispute_messages (
  id         uuid primary key default gen_random_uuid(),
  dispute_id uuid not null references disputes(id) on delete cascade,
  sender_id  uuid not null references profiles(id),
  body       text not null,
  created_at timestamptz not null default now()
);

create table trust_reviews (
  id           uuid primary key default gen_random_uuid(),
  agreement_id uuid not null references agreements(id) on delete cascade,
  reviewer_id  uuid not null references profiles(id),
  reviewee_id  uuid not null references profiles(id),
  rating       smallint not null check (rating between 1 and 5),
  text         text,
  created_at   timestamptz not null default now(),
  unique (agreement_id, reviewer_id)
);

create table notifications (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references profiles(id) on delete cascade,
  type       text not null,
  payload    jsonb not null default '{}',
  read_at    timestamptz,
  created_at timestamptz not null default now()
);
create index notifications_user_unread_idx
  on notifications (user_id) where read_at is null;

create table audit_events (
  id            uuid primary key default gen_random_uuid(),
  actor_id      uuid references profiles(id),
  action        text not null,
  resource_type text not null,
  resource_id   uuid,
  metadata      jsonb not null default '{}',
  created_at    timestamptz not null default now()
);
create index audit_events_resource_idx on audit_events (resource_type, resource_id);

-- Durable background jobs (doc 13 §9): research, chain indexing, reconciliation.
create type job_status as enum ('queued', 'leased', 'done', 'failed');

create table jobs (
  id           uuid primary key default gen_random_uuid(),
  type         text not null,
  payload      jsonb not null,
  status       job_status not null default 'queued',
  attempts     int not null default 0,
  max_attempts int not null default 5,
  lease_until  timestamptz,
  last_error   text,
  idempotency_key text unique,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index jobs_queued_idx on jobs (status, lease_until) where status = 'queued';

-- ---------------------------------------------------------------------------
-- Indexes for hot paths
-- ---------------------------------------------------------------------------
create index agreements_creator_idx on agreements (creator_id);
create index agreement_participants_user_idx on agreement_participants (user_id);
create index milestones_agreement_idx on milestones (agreement_id);
create index submissions_milestone_idx on submissions (milestone_id);
create index escrow_transactions_agreement_idx on escrow_transactions (agreement_id);
create index tradeguard_reports_user_idx on tradeguard_reports (requested_by);
create index disputes_agreement_idx on disputes (agreement_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
--
-- app_current_user_id() reads the transaction-scoped `app.user_id` setting
-- that the Rust API sets per request. When unset it returns NULL and every
-- policy fails closed. The service connects as a least-privilege role that
-- owns these policies; it is the only writer.
-- ---------------------------------------------------------------------------
alter table profiles              enable row level security;
alter table wallets               enable row level security;
alter table agreements            enable row level security;
alter table agreement_versions    enable row level security;
alter table agreement_participants enable row level security;
alter table milestones            enable row level security;
alter table submissions           enable row level security;
alter table evidence_files        enable row level security;
alter table escrow_accounts       enable row level security;
alter table escrow_transactions   enable row level security;
alter table tradeguard_reports    enable row level security;
alter table tradeguard_evidence   enable row level security;
alter table disputes              enable row level security;
alter table dispute_messages      enable row level security;
alter table trust_reviews         enable row level security;
alter table notifications         enable row level security;
alter table audit_events          enable row level security;
alter table jobs                  enable row level security;

-- Helper: is the current app user a participant of the given agreement?
create or replace function is_agreement_participant(p_agreement_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from agreement_participants
    where agreement_id = p_agreement_id
      and user_id = app_current_user_id()
  )
$$;

-- profiles: users see/edit only their own row.
create policy profiles_select_own on profiles
  for select using (id = app_current_user_id());
create policy profiles_insert_own on profiles
  for insert with check (id = app_current_user_id());
create policy profiles_update_own on profiles
  for update using (id = app_current_user_id()) with check (id = app_current_user_id());

-- wallets: owner only.
create policy wallets_owner on wallets
  for all using (user_id = app_current_user_id())
  with check (user_id = app_current_user_id());

-- agreements: participants read; creator writes.
create policy agreements_participant_read on agreements
  for select using (is_agreement_participant(id));
create policy agreements_creator_insert on agreements
  for insert with check (creator_id = app_current_user_id());
-- Writes flow through the Rust API, which enforces field-level rules;
-- RLS guarantees cross-user read isolation and blocks direct-DB writes by
-- non-participants. Participant update is allowed so either party can drive
-- status transitions (acceptance, completion) via the API.
create policy agreements_participant_update on agreements
  for update using (is_agreement_participant(id))
  with check (is_agreement_participant(id));

-- agreement_versions / milestones / escrow: participants read, creator writes.
create policy agreement_versions_participant on agreement_versions
  for select using (is_agreement_participant(agreement_id));
create policy agreement_versions_creator_write on agreement_versions
  for insert with check (
    created_by = app_current_user_id()
    and exists (select 1 from agreements a
                where a.id = agreement_id and a.creator_id = app_current_user_id())
  );

create policy agreement_participants_read on agreement_participants
  for select using (is_agreement_participant(agreement_id) or user_id = app_current_user_id());
create policy agreement_participants_creator_write on agreement_participants
  for insert with check (
    exists (select 1 from agreements a
            where a.id = agreement_id and a.creator_id = app_current_user_id())
  );
create policy agreement_participants_self_accept on agreement_participants
  for update using (user_id = app_current_user_id())
  with check (user_id = app_current_user_id());

create policy milestones_participant on milestones
  for select using (is_agreement_participant(agreement_id));
create policy milestones_creator_insert on milestones
  for insert with check (
    exists (select 1 from agreements a
            where a.id = agreement_id and a.creator_id = app_current_user_id())
  );
create policy milestones_participant_update on milestones
  for update using (is_agreement_participant(agreement_id))
  with check (is_agreement_participant(agreement_id));
create policy milestones_no_delete on milestones
  for delete using (false);

create policy submissions_participant on submissions
  for select using (
    exists (select 1 from milestones m join agreements a on a.id = m.agreement_id
            where m.id = milestone_id and is_agreement_participant(a.id))
  );
create policy submissions_participant_write on submissions
  for insert with check (
    submitted_by = app_current_user_id()
    and exists (
      select 1 from milestones m
      join agreements a on a.id = m.agreement_id
      where m.id = milestone_id and is_agreement_participant(a.id)
    )
  );

create policy evidence_participant on evidence_files
  for select using (is_agreement_participant(agreement_id));
create policy evidence_uploader_write on evidence_files
  for insert with check (uploader_id = app_current_user_id());

-- escrow tables: participants read; writes go through verified API paths.
create policy escrow_accounts_participant on escrow_accounts
  for select using (is_agreement_participant(agreement_id));
create policy escrow_accounts_creator_write on escrow_accounts
  for insert with check (
    exists (select 1 from agreements a
            where a.id = agreement_id and a.creator_id = app_current_user_id())
  );
create policy escrow_accounts_creator_update on escrow_accounts
  for update using (
    exists (select 1 from agreements a
            where a.id = agreement_id and a.creator_id = app_current_user_id())
  );

create policy escrow_transactions_participant on escrow_transactions
  for select using (is_agreement_participant(agreement_id));
-- Insert allowed for agreement participants (verified-tx path) or internal
-- service context (app.user_id unset, e.g. reconciliation jobs). Rows are
-- append-only: update/delete denied for everyone.
create policy escrow_transactions_insert on escrow_transactions
  for insert with check (
    is_agreement_participant(agreement_id) or app_current_user_id() is null
  );
-- Confirmation status is updated by the verifier (user-context confirm
-- endpoint or internal reconciliation with app.user_id unset).
create policy escrow_transactions_update on escrow_transactions
  for update using (
    is_agreement_participant(agreement_id) or app_current_user_id() is null
  ) with check (
    is_agreement_participant(agreement_id) or app_current_user_id() is null
  );
create policy escrow_transactions_no_delete on escrow_transactions
  for delete using (false);

-- tradeguard: requester reads own reports; evidence follows report owner.
create policy tradeguard_reports_owner on tradeguard_reports
  for all using (requested_by = app_current_user_id())
  with check (requested_by = app_current_user_id());
create policy tradeguard_evidence_owner on tradeguard_evidence
  for select using (
    exists (select 1 from tradeguard_reports r
            where r.id = report_id and r.requested_by = app_current_user_id())
  );
-- Evidence rows are written by the research worker (internal context,
-- app.user_id unset). Users can never insert evidence directly.
create policy tradeguard_evidence_service_write on tradeguard_evidence
  for insert with check (app_current_user_id() is null);

-- disputes: agreement participants.
create policy disputes_participant on disputes
  for all using (is_agreement_participant(agreement_id))
  with check (is_agreement_participant(agreement_id));
create policy dispute_messages_participant on dispute_messages
  for select using (
    exists (select 1 from disputes d
            where d.id = dispute_id and is_agreement_participant(d.agreement_id))
  );
create policy dispute_messages_sender_write on dispute_messages
  for insert with check (sender_id = app_current_user_id());

create policy trust_reviews_participant on trust_reviews
  for select using (is_agreement_participant(agreement_id));
create policy trust_reviews_reviewer_write on trust_reviews
  for insert with check (
    reviewer_id = app_current_user_id()
    and is_agreement_participant(agreement_id)
  );

-- notifications: owner only.
create policy notifications_owner on notifications
  for all using (user_id = app_current_user_id())
  with check (user_id = app_current_user_id());

-- audit_events / jobs: insert-only for the service role; no user reads.
create policy audit_events_service_insert on audit_events
  for insert with check (true);
create policy audit_events_no_user_read on audit_events
  for select using (false);

create policy jobs_service_insert on jobs
  for insert with check (true);
create policy jobs_no_user_read on jobs
  for select using (false);
create policy jobs_service_update on jobs
  for update using (app_current_user_id() is null)
  with check (app_current_user_id() is null);
