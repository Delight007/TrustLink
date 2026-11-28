-- Creator read access on agreements (doc 13 §5, RLS hardening).
--
-- Problem: every read policy on agreements/agreement_participants requires
-- is_agreement_participant(), which is false until a participant row exists.
-- But agreement_participants' insert policy checks
--   exists (select 1 from agreements where creator_id = app_current_user_id())
-- and that subquery is itself subject to agreements RLS — so a creator could
-- never add even their own participant row, and could never read back an
-- agreement they just created.
--
-- Fix: the creator may always SELECT their own agreements. That single
-- permissive policy unblocks the participant-insert exists-check, after
-- which normal participant policies take over. No write policies change.

create policy agreements_creator_select on agreements
  for select using (creator_id = app_current_user_id());
