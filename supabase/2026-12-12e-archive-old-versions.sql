-- لما تنرفع نسخة جديدة: فيديو النسخ القديمة بينحذف (توفير مساحة) وملاحظاتها بتضل
alter table public.review_versions drop constraint if exists review_versions_state_check;
alter table public.review_versions add constraint review_versions_state_check check (state in ('uploading', 'ready', 'archived'));

-- بترجّع النسخ القديمة يلي لازم ينمسح فيديوها، وبتعلّمها «archived»
create or replace function public.review_archive_old(p_version uuid) returns setof uuid
language plpgsql security definer set search_path = public as $$
declare nv review_versions;
begin
  select * into nv from review_versions where id = p_version;
  if not found or nv.state <> 'ready' then return; end if;
  if not (askon_admin() or nv.uploaded_by = auth.uid()) then raise exception 'not allowed'; end if;
  return query
    update review_versions set state = 'archived', file_key = null, orig_key = null, shared = false
    where asset_id = nv.asset_id and id <> nv.id and n < nv.n and state = 'ready'
    returning id;
end $$;
revoke execute on function public.review_archive_old(uuid) from public, anon;
grant execute on function public.review_archive_old(uuid) to authenticated;
