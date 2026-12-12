-- إصلاح: تعارض اسم المتغير c مع اسم الجدول بدالة ملاحظات الزبون
create or replace function public.review_public_comment(p_token text, p_pass text, p_version uuid, p_t numeric, p_name text, p_body text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare l review_links; a review_assets; c review_comments; n int;
begin
  l := review_link_ok(p_token, p_pass);
  if l is null or l.id is null then raise exception 'link'; end if;
  if not exists (select 1 from review_versions where id = p_version and asset_id = l.asset_id and state = 'ready' and shared) then raise exception 'version'; end if;
  select count(*) into n from review_comments rc join review_versions rv on rv.id = rc.version_id where rv.asset_id = l.asset_id and rc.source = 'client' and rc.created_at > now() - interval '1 day';
  if n >= 300 then raise exception 'limit'; end if;
  select * into a from review_assets where id = l.asset_id;
  insert into review_comments (version_id, t, body, source, author, client_name)
  values (p_version, greatest(0, coalesce(p_t, 0)), left(trim(p_body), 2000), 'client', null, left(nullif(trim(p_name), ''), 60)) returning * into c;
  update review_assets set status = 'changes', updated_at = now() where id = a.id and status <> 'approved';
  insert into activity (actor, kind, detail, targets, project_id, meta)
  values (null, 'client_comment', left(c.body, 160),
    array(select distinct x from unnest(array[a.owner_id, a.created_by] || array(select id from profiles where is_admin and active)) x where x is not null),
    a.project_id, jsonb_build_object('client_name', c.client_name, 'asset', a.id, 'asset_title', a.title, 'version', p_version, 't', c.t));
  return jsonb_build_object('id', c.id, 'v', c.version_id, 't', c.t, 'body', c.body, 'name', c.client_name, 'at', c.created_at, 'done', false);
end $$;
