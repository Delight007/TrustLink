-- Service-context access for auth provisioning (doc 13 §5 pattern 2).
--
-- Auth flows (challenge verify, first-login profile/wallet creation, session
-- management, /me lookups) run BEFORE or OUTSIDE a user-scoped transaction,
-- i.e. with app.user_id unset (NULL). The API service is trusted and
-- enforces authorization in the service layer; RLS remains defense-in-depth
-- for user-context queries. This migration admits the NULL (service)
-- context on profiles/wallets only — all other tables stay strict until
-- their feature repositories define the needed context explicitly.

drop policy if exists profiles_select_own on profiles;
drop policy if exists profiles_insert_own on profiles;
drop policy if exists profiles_update_own on profiles;

create policy profiles_select on profiles
  for select using (id = app_current_user_id() or app_current_user_id() is null);
create policy profiles_insert on profiles
  for insert with check (id = app_current_user_id() or app_current_user_id() is null);
create policy profiles_update on profiles
  for update using (id = app_current_user_id() or app_current_user_id() is null)
  with check (id = app_current_user_id() or app_current_user_id() is null);

drop policy if exists wallets_owner on wallets;

create policy wallets_all on wallets
  for all using (user_id = app_current_user_id() or app_current_user_id() is null)
  with check (user_id = app_current_user_id() or app_current_user_id() is null);
