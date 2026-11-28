-- Invite revision flow (agreement change requests).
--
-- 1. New agreement status 'changes_requested': the invitee asked for
--    changes; the creator must revise terms before the invitee can accept.
-- 2. agreements.change_request_note stores the invitee's latest note so the
--    creator can see what to fix.
-- 3. Creator may delete milestones so a revision can replace the milestone
--    set (insert policy already exists for creators).

alter type agreement_status add value if not exists 'changes_requested';

alter table agreements
  add column if not exists change_request_note text;

create policy milestones_creator_delete on milestones
  for delete using (
    exists (
      select 1 from agreements a
      where a.id = agreement_id
        and a.creator_id = app_current_user_id()
    )
  );
