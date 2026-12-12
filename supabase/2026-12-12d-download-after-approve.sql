-- تنزيل النسخة الأصلية بعد موافقة الزبون (خيار لكل رابط)
alter table public.review_links add column if not exists download_after_approve boolean not null default false;

create or replace function public.review_public(p_token text, p_pass text default null) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare l review_links; a review_assets; pr projects;
begin
  l := review_link_ok(p_token, p_pass);
  if l is null or l.token is null then return jsonb_build_object('error', 'gone'); end if;
  if l.id is null then return jsonb_build_object('error', 'pass'); end if;
  select * into a from review_assets where id = l.asset_id;
  select * into pr from projects where id = a.project_id;
  return jsonb_build_object(
    'title', a.title, 'project', pr.name, 'client', coalesce((select name from clients where id = pr.client_id), pr.client),
    'allow_download', l.allow_download, 'dl_after', l.download_after_approve, 'approved', case when l.approved_at is null then null else jsonb_build_object('version', l.approved_version, 'name', l.approved_name, 'at', l.approved_at) end,
    'versions', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'n', v.n, 'at', v.created_at, 'duration', v.duration, 'name', v.file_name, 'size', v.file_size,
                  'orig', v.orig_key is not null and (l.allow_download or (l.download_after_approve and l.approved_version = v.id)), 'has_orig', v.orig_key is not null, 'orig_name', v.orig_name, 'orig_size', v.orig_size) order by v.n)
                from review_versions v where v.asset_id = a.id and v.state = 'ready' and v.shared), '[]'::jsonb),
    'comments', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'v', c.version_id, 't', c.t, 'body', c.body, 'name', c.client_name, 'at', c.created_at, 'done', c.resolved) order by c.t)
                from review_comments c join review_versions v on v.id = c.version_id where v.asset_id = a.id and c.source = 'client'), '[]'::jsonb));
end $$;

create or replace function public.review_public_media(p_token text, p_pass text, p_version uuid, p_kind text) returns text
language plpgsql stable security definer set search_path = public as $$
declare l review_links; v review_versions;
begin
  l := review_link_ok(p_token, p_pass);
  if l is null or l.id is null then return null; end if;
  select * into v from review_versions where id = p_version and asset_id = l.asset_id and state = 'ready' and shared;
  if not found then return null; end if;
  if p_kind = 'orig' then return case when l.allow_download or (l.download_after_approve and l.approved_version = v.id) then coalesce(v.orig_key, v.file_key) else null end; end if;
  return v.file_key;
end $$;
