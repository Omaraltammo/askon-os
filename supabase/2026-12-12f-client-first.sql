-- AskON OS v7 — العميل أولاً، بعدين المشروع. بدون قوالب ولا مراحل.
-- شغّل الملف مرة وحدة بمحرر SQL في Supabase.

-- 1) العملاء: معلومات إضافية + عميل داخلي «آسكون»
alter table public.clients add column if not exists sector   text;
alter table public.clients add column if not exists owner_id uuid references public.profiles(id) on delete set null;
alter table public.clients add column if not exists internal boolean not null default false;
insert into public.clients (name, internal, sector) values ('آسكون', true, 'شغل داخلي')
  on conflict (name) do update set internal = true;

-- 2) المشاريع: مسؤول، فريق بأدوار، مواعيد مهمة حرّة، روابط وملفات البريف
alter table public.projects add column if not exists lead_id    uuid references public.profiles(id) on delete set null;
alter table public.projects add column if not exists team       jsonb not null default '[]'::jsonb;
alter table public.projects add column if not exists milestones jsonb not null default '[]'::jsonb;
alter table public.projects add column if not exists links      jsonb not null default '[]'::jsonb;

-- كل مشروع إلو عميل: من اسم العميل القديم، والباقي تحت «آسكون»
insert into public.clients (name) select distinct trim(client) from public.projects
  where coalesce(trim(client), '') <> '' on conflict (name) do nothing;
update public.projects p set client_id = c.id from public.clients c
  where p.client_id is null and c.name = trim(p.client);
update public.projects set client_id = (select id from public.clients where name = 'آسكون') where client_id is null;

-- حالات المشروع: مقترح، شغّال، مسلّم (ناطر موافقة/دفعة)، منتهي، مرفوض
do $$ declare r record; begin
  for r in select conname from pg_constraint where conrelid = 'public.projects'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%status%' loop
    execute format('alter table public.projects drop constraint %I', r.conname);
  end loop; end $$;
update public.projects set status = 'done' where status = 'archived';
alter table public.projects add constraint projects_status_chk check (status in ('proposed','active','delivered','done','rejected'));

drop policy if exists "edit" on public.projects;
create policy "edit" on public.projects for update to authenticated
  using (askon_admin() or (askon_can('projects_write') and status in ('active','delivered','done')) or (proposed_by = auth.uid() and status = 'proposed'))
  with check (askon_admin() or (askon_can('projects_write') and status in ('active','delivered','done')) or (proposed_by = auth.uid() and status = 'proposed'));

-- 3) لوح المشروع: علامة «عالق» على أي بند
alter table public.tasks add column if not exists blocked boolean not null default false;

-- 4) موعد لكل تسليم (اختياري)
alter table public.review_assets add column if not exists due date;

-- 5) صفحة الزبون بتاخد اسم العميل من جدول العملاء بس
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
    'title', a.title, 'project', pr.name, 'client', (select name from clients where id = pr.client_id and not internal),
    'allow_download', l.allow_download, 'dl_after', l.download_after_approve, 'approved', case when l.approved_at is null then null else jsonb_build_object('version', l.approved_version, 'name', l.approved_name, 'at', l.approved_at) end,
    'versions', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'n', v.n, 'at', v.created_at, 'duration', v.duration, 'name', v.file_name, 'size', v.file_size,
                  'orig', v.orig_key is not null and (l.allow_download or (l.download_after_approve and l.approved_version = v.id)), 'has_orig', v.orig_key is not null, 'orig_name', v.orig_name, 'orig_size', v.orig_size) order by v.n)
                from review_versions v where v.asset_id = a.id and v.state = 'ready' and v.shared), '[]'::jsonb),
    'comments', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'v', c.version_id, 't', c.t, 'body', c.body, 'name', c.client_name, 'at', c.created_at, 'done', c.resolved) order by c.t)
                from review_comments c join review_versions v on v.id = c.version_id where v.asset_id = a.id and c.source = 'client'), '[]'::jsonb));
end $$;

-- 6) حذف القديم: المراحل، قوالب المراحل، مراحل التايملاين، واسم العميل النصّي
alter table public.projects drop column if exists stages;
alter table public.projects drop column if exists client;
alter table public.tasks    drop column if exists stage;
alter table public.tasks    drop column if exists phase;
delete from public.app_settings where key = 'stage_templates';

select (select count(*) from public.clients) as clients, (select count(*) from public.projects where client_id is null) as projects_without_client;
