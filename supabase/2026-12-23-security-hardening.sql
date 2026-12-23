-- AskON OS — تقوية الحماية (مطبّقة على قاعدة البيانات بتاريخ 2026-12-23)

-- ===== lock_new_accounts =====
-- New accounts start suspended with no access until an admin activates them.
alter table public.profiles alter column active set default false;

alter policy "self insert" on public.profiles
  with check (id = auth.uid() and is_admin = false and active = false and access = '{}'::jsonb and units = '{}'::text[]);

-- Suspended / not-yet-activated accounts see and write nothing (own profile only, so the app can say "suspended").
alter policy "read" on public.profiles using (id = auth.uid() or askon_active());

alter policy "read" on public.activity using (
  askon_active()
  and (task_id is null or exists (select 1 from public.tasks t where t.id = activity.task_id))
  and (note_id is null or exists (select 1 from public.notes n where n.id = activity.note_id)));
alter policy "activity_insert" on public.activity with check (actor = auth.uid() and askon_active());
alter policy "comments_insert" on public.comments with check (author = auth.uid() and askon_active());
alter policy "att insert" on public.attachments with check (uploaded_by = auth.uid() and askon_active());

-- ===== lock_attachment_files_to_active_members =====
alter policy "att files read" on storage.objects using (bucket_id = 'attachments' and public.askon_active());
alter policy "att files upload" on storage.objects with check (bucket_id = 'attachments' and (storage.foldername(name))[1] = (auth.uid())::text and public.askon_active());

-- ===== harden_functions_and_two_step =====
-- 1) Two-step login: once a member has a verified second factor, the password alone is not enough.
--    Members without a second factor are not affected.
create or replace function public.askon_mfa_ok() returns boolean
language sql stable security definer set search_path to '' as $f$
  select coalesce(auth.jwt()->>'aal', 'aal1') = 'aal2'
      or not exists (select 1 from auth.mfa_factors f where f.user_id = auth.uid() and f.status = 'verified')
$f$;

create or replace function public.askon_active() returns boolean
language sql stable security definer set search_path to 'public' as $f$
  select public.askon_mfa_ok() and coalesce((select p.active from public.profiles p where p.id = auth.uid()), false)
$f$;
create or replace function public.askon_admin() returns boolean
language sql stable security definer set search_path to 'public' as $f$
  select public.askon_mfa_ok() and coalesce((select p.is_admin and p.active from public.profiles p where p.id = auth.uid()), false)
$f$;
create or replace function public.askon_is_admin() returns boolean
language sql stable security definer set search_path to 'public' as $f$ select public.askon_admin() $f$;
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path to 'public' as $f$ select public.askon_admin() $f$;
create or replace function public.askon_unit_ok(u text) returns boolean
language sql stable security definer set search_path to 'public' as $f$
  select public.askon_mfa_ok() and coalesce((select p.active and (p.is_admin or u is null or u = any(p.units)) from public.profiles p where p.id = auth.uid()), false)
$f$;
create or replace function public.askon_level(sec text) returns text
language sql stable security definer set search_path to 'public' as $f$
  select case when not public.askon_mfa_ok() or not p.active then 'none' when p.is_admin then 'edit'
              else coalesce(nullif(p.access->>sec, ''), 'none') end
    from public.profiles p where p.id = auth.uid()
$f$;
create or replace function public.askon_can(kind text) returns boolean
language sql stable security definer set search_path to 'public' as $f$
  select public.askon_mfa_ok() and coalesce((
    select case
      when not p.active then false
      when p.is_admin then true
      when kind = 'tasks_read'     then exists (select 1 from jsonb_each_text(p.access) a where a.key in ('studio','projects','agenda','today','board','table','calendar') and a.value in ('view','edit'))
      when kind = 'tasks_write'    then exists (select 1 from jsonb_each_text(p.access) a where a.key in ('studio','projects','agenda','today','board','table','calendar') and a.value = 'edit')
      when kind = 'projects_read'  then exists (select 1 from jsonb_each_text(p.access) a where a.key in ('studio','projects','agenda','today','board','table','calendar') and a.value in ('view','edit'))
      when kind = 'projects_write' then coalesce(p.access->>'projects','none') = 'edit'
      when kind = 'notes_read'     then coalesce(p.access->>'ideas', p.access->>'notes', 'none') in ('view','edit')
      when kind = 'notes_write'    then coalesce(p.access->>'ideas', p.access->>'notes', 'none') = 'edit'
      else false end
    from public.profiles p where p.id = auth.uid()), false)
$f$;

-- 2) Fixed search_path on the remaining helpers
alter function public.guard_sop() set search_path to 'public';
alter function public.askon_mine(uuid[], uuid) set search_path to 'public';
alter function public.askon_rank(text) set search_path to 'public';
alter function public.askon_reset_remind() set search_path to 'public';

-- 3) Functions strangers have no reason to call: signed-in members only
revoke execute on function public.askon_mfa_ok(), public.askon_active(), public.askon_admin(), public.askon_is_admin(), public.is_admin(),
  public.askon_unit_ok(text), public.askon_level(text), public.askon_can(text), public.askon_mine(uuid[], uuid), public.askon_rank(text),
  public.askon_set_secret(text, text), public.review_set_pass(uuid, text) from public, anon;
grant execute on function public.askon_mfa_ok(), public.askon_active(), public.askon_admin(), public.askon_is_admin(), public.is_admin(),
  public.askon_unit_ok(text), public.askon_level(text), public.askon_can(text), public.askon_mine(uuid[], uuid), public.askon_rank(text),
  public.askon_set_secret(text, text), public.review_set_pass(uuid, text) to authenticated, service_role;

-- 4) Internal functions nobody calls directly
revoke execute on function public.askon_cron_ok(text), public.askon_invoice_no(), public.askon_next_contract_no(), public.askon_next_quote_no(),
  public.askon_receipt_no(), public.askon_reset_remind(), public.guard_sop() from public, anon, authenticated;

-- 5) The keys table: no direct access at all
revoke all on table public.app_secrets from anon, authenticated;

