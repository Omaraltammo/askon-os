-- AskON OS — غرفة العرض (مراجعة التسليمات + رابط الزبون)، العملاء، التذكيرات والإشعارات
-- آمن لإعادة التشغيل، وما بيمسح أي بيانات.
begin;

create extension if not exists pgcrypto with schema extensions;

-- 0) النشاط: بيقبل حركات من الزبون (بلا حساب)
alter table public.activity alter column actor drop not null;
alter table public.activity add column if not exists meta jsonb;

-- 1) العملاء
create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 120),
  contact text, phone text, email text, notes text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.clients enable row level security;
drop policy if exists "read" on public.clients;
drop policy if exists "write" on public.clients;
drop policy if exists "edit" on public.clients;
drop policy if exists "remove" on public.clients;
create policy "read"   on public.clients for select to authenticated using (askon_can('projects_read'));
create policy "write"  on public.clients for insert to authenticated with check (askon_admin() or askon_can('projects_write'));
create policy "edit"   on public.clients for update to authenticated using (askon_admin() or askon_can('projects_write'));
create policy "remove" on public.clients for delete to authenticated using (askon_admin());
alter table public.projects add column if not exists client_id uuid references public.clients(id) on delete set null;
insert into public.clients (name) select distinct trim(client) from public.projects where coalesce(trim(client), '') <> '' on conflict (name) do nothing;
update public.projects p set client_id = c.id from public.clients c where p.client_id is null and trim(p.client) = c.name;

-- 2) التذكيرات
alter table public.tasks add column if not exists remind_before int check (remind_before between 0 and 20160);
alter table public.tasks add column if not exists reminded_at timestamptz;
create or replace function public.askon_reset_remind() returns trigger language plpgsql as $$
begin
  if new.due_date is distinct from old.due_date or new.due_time is distinct from old.due_time or new.remind_before is distinct from old.remind_before then
    new.reminded_at := null;
  end if;
  return new;
end $$;
drop trigger if exists askon_reset_remind on public.tasks;
create trigger askon_reset_remind before update on public.tasks for each row execute function public.askon_reset_remind();

-- 3) اشتراكات الإشعارات (لكل جهاز)
create table if not exists public.push_subs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid(),
  endpoint text not null unique,
  p256dh text not null, auth text not null, ua text,
  created_at timestamptz not null default now()
);
alter table public.push_subs enable row level security;
drop policy if exists "own" on public.push_subs;
create policy "own" on public.push_subs for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- 4) أسرار الخادم (ما حدا بيقدر يقرأها، بس المدير بيكتبها عبر دالة)
create table if not exists public.app_secrets (key text primary key, value text not null, updated_at timestamptz not null default now());
alter table public.app_secrets enable row level security;
create or replace function public.askon_set_secret(k text, v text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not askon_admin() then raise exception 'admin only'; end if;
  insert into app_secrets (key, value, updated_at) values (k, v, now())
  on conflict (key) do update set value = excluded.value, updated_at = now();
end $$;
grant execute on function public.askon_set_secret(text, text) to authenticated;
create or replace function public.askon_cron_ok(k text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select value = k from app_secrets where key = 'cron'), false) and length(coalesce(k, '')) >= 32
$$;

-- التذكيرات المستحقة (الخادم بيطلبها كل دقيقة) — بيعلّمها كمرسلة
create or replace function public.askon_due_reminders(k text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare out jsonb;
begin
  if not askon_cron_ok(k) then return '[]'::jsonb; end if;
  with due as (
    select t.id, t.title, t.due_date, t.due_time, t.location,
           coalesce(nullif(t.assignee_ids, '{}'), case when t.assignee_id is not null then array[t.assignee_id] else array[t.created_by] end) as users
    from tasks t
    where t.remind_before is not null and t.reminded_at is null and t.status <> 'completed' and t.due_date is not null
      and ((t.due_date + coalesce(t.due_time, time '09:00')) at time zone 'Asia/Damascus') - make_interval(mins => t.remind_before) <= now()
      and ((t.due_date + coalesce(t.due_time, time '09:00')) at time zone 'Asia/Damascus') > now() - interval '12 hours'
    limit 200
  ), mark as (update tasks set reminded_at = now() where id in (select id from due) returning id)
  select coalesce(jsonb_agg(jsonb_build_object('task', d.id, 'title', d.title, 'date', d.due_date, 'time', to_char(d.due_time, 'HH24:MI'), 'location', d.location,
         'subs', (select coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)), '[]'::jsonb) from push_subs s where s.user_id = any(d.users)))), '[]'::jsonb)
  into out from due d;
  return out;
end $$;

-- طابور إشعارات النشاط (ذكر، إسناد، ملاحظة زبون، موافقة...) من آخر مؤشر
create or replace function public.askon_push_queue(k text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cur timestamptz; out jsonb; mx timestamptz;
begin
  if not askon_cron_ok(k) then return '[]'::jsonb; end if;
  select coalesce((select value::timestamptz from app_secrets where key = 'push_cursor'), now() - interval '2 minutes') into cur;
  select max(created_at) into mx from activity where created_at > cur;
  if mx is null then return '[]'::jsonb; end if;
  select coalesce(jsonb_agg(x), '[]'::jsonb) into out from (
    select jsonb_build_object('kind', a.kind, 'detail', left(coalesce(a.detail, ''), 160), 'task', a.task_id, 'project', a.project_id, 'meta', a.meta,
      'actor', coalesce((select name from profiles where id = a.actor), a.meta->>'client_name', 'العميل'),
      'title', coalesce((select title from tasks where id = a.task_id), (select name from projects where id = a.project_id), ''),
      'subs', (select coalesce(jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth)), '[]'::jsonb)
               from push_subs s where s.user_id = any(coalesce(a.targets, '{}')) and s.user_id is distinct from a.actor)) as x
    from activity a
    where a.created_at > cur and a.created_at <= mx and a.kind in ('mention', 'assigned', 'comment', 'client_comment', 'client_approved', 'approved', 'rejected', 'proposed', 'review_ready')
    order by a.created_at limit 100) q;
  insert into app_secrets (key, value) values ('push_cursor', mx::text) on conflict (key) do update set value = excluded.value, updated_at = now();
  return out;
end $$;

create or replace function public.askon_admin_subs(k text) returns jsonb
language sql stable security definer set search_path = public as $$
  select case when askon_cron_ok(k) then coalesce((select jsonb_agg(jsonb_build_object('endpoint', s.endpoint, 'p256dh', s.p256dh, 'auth', s.auth))
    from push_subs s join profiles p on p.id = s.user_id where p.is_admin and p.active), '[]'::jsonb) else '[]'::jsonb end
$$;
create or replace function public.askon_push_drop(k text, ep text) returns void
language sql security definer set search_path = public as $$ delete from push_subs where askon_cron_ok(k) and endpoint = ep $$;
grant execute on function public.askon_due_reminders(text), public.askon_push_queue(text), public.askon_admin_subs(text), public.askon_push_drop(text, text) to anon, authenticated;

-- 5) غرفة العرض
create table if not exists public.review_assets (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null check (char_length(title) between 1 and 160),
  owner_id uuid,
  status text not null default 'internal' check (status in ('internal', 'changes', 'ready', 'client', 'approved')),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.review_versions (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid not null references public.review_assets(id) on delete cascade,
  n int not null,
  file_key text, file_name text, file_size bigint, mime text, duration numeric,
  orig_key text, orig_name text, orig_size bigint,
  state text not null default 'uploading' check (state in ('uploading', 'ready')),
  shared boolean not null default false,
  note text,
  uploaded_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  unique (asset_id, n)
);
create table if not exists public.review_comments (
  id uuid primary key default gen_random_uuid(),
  version_id uuid not null references public.review_versions(id) on delete cascade,
  t numeric not null default 0 check (t >= 0),
  body text not null check (char_length(body) between 1 and 2000),
  source text not null default 'team' check (source in ('team', 'client')),
  author uuid default auth.uid(),
  client_name text,
  resolved boolean not null default false,
  resolved_by uuid,
  created_at timestamptz not null default now()
);
create table if not exists public.review_links (
  id uuid primary key default gen_random_uuid(),
  asset_id uuid not null references public.review_assets(id) on delete cascade,
  token text not null unique default encode(extensions.gen_random_bytes(18), 'hex'),
  label text,
  active boolean not null default true,
  expires_at timestamptz,
  pass_hash text,
  allow_download boolean not null default true,
  download_after_approve boolean not null default false,
  approved_version uuid, approved_name text, approved_at timestamptz,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create index if not exists review_assets_project on public.review_assets(project_id);
create index if not exists review_versions_asset on public.review_versions(asset_id);
create index if not exists review_comments_version on public.review_comments(version_id);

alter table public.review_assets enable row level security;
alter table public.review_versions enable row level security;
alter table public.review_comments enable row level security;
alter table public.review_links enable row level security;
do $$ declare r record; begin
  for r in select tablename, policyname from pg_policies where schemaname = 'public' and tablename in ('review_assets','review_versions','review_comments','review_links') loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop; end $$;
create policy "read"   on public.review_assets for select to authenticated using (askon_can('projects_read'));
create policy "write"  on public.review_assets for insert to authenticated with check (askon_can('tasks_write'));
create policy "edit"   on public.review_assets for update to authenticated using (askon_can('tasks_write'));
create policy "remove" on public.review_assets for delete to authenticated using (askon_admin() or created_by = auth.uid());
create policy "read"   on public.review_versions for select to authenticated using (askon_can('projects_read'));
create policy "write"  on public.review_versions for insert to authenticated with check (askon_can('tasks_write'));
create policy "edit"   on public.review_versions for update to authenticated using (askon_can('tasks_write'));
create policy "remove" on public.review_versions for delete to authenticated using (askon_admin() or uploaded_by = auth.uid());
create policy "read"   on public.review_comments for select to authenticated using (askon_can('projects_read'));
create policy "write"  on public.review_comments for insert to authenticated with check (askon_can('tasks_write') and source = 'team' and author = auth.uid());
create policy "edit"   on public.review_comments for update to authenticated using (askon_can('tasks_write'));
create policy "remove" on public.review_comments for delete to authenticated using (askon_admin() or author = auth.uid());
create policy "read"   on public.review_links for select to authenticated using (askon_admin() or askon_can('projects_write'));
create policy "write"  on public.review_links for insert to authenticated with check (askon_admin() or askon_can('projects_write'));
create policy "edit"   on public.review_links for update to authenticated using (askon_admin() or askon_can('projects_write'));
create policy "remove" on public.review_links for delete to authenticated using (askon_admin());

-- كلمة سر الرابط (اختيارية) — بتنخزن مشفّرة
create or replace function public.review_set_pass(p_link uuid, p_pass text) returns void
language plpgsql security definer set search_path = public, extensions as $$
begin
  if not (askon_admin() or askon_can('projects_write')) then raise exception 'not allowed'; end if;
  update review_links set pass_hash = case when coalesce(p_pass, '') = '' then null else extensions.crypt(p_pass, extensions.gen_salt('bf')) end where id = p_link;
end $$;
grant execute on function public.review_set_pass(uuid, text) to authenticated;

-- ===== واجهة الزبون (بلا حساب): كلها بتمر من الرمز تبع الرابط =====
create or replace function public.review_link_ok(p_token text, p_pass text) returns public.review_links
language plpgsql stable security definer set search_path = public, extensions as $$
declare l review_links;
begin
  select * into l from review_links where token = p_token and length(p_token) >= 24;
  if not found or not l.active or (l.expires_at is not null and l.expires_at < now()) then return null; end if;
  if l.pass_hash is not null and (p_pass is null or extensions.crypt(p_pass, l.pass_hash) <> l.pass_hash) then
    l.id := null; return l;  -- id فاضي = بدها كلمة سر
  end if;
  return l;
end $$;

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

create or replace function public.review_public_approve(p_token text, p_pass text, p_version uuid, p_name text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare l review_links; a review_assets;
begin
  l := review_link_ok(p_token, p_pass);
  if l is null or l.id is null then raise exception 'link'; end if;
  if not exists (select 1 from review_versions where id = p_version and asset_id = l.asset_id and state = 'ready' and shared) then raise exception 'version'; end if;
  select * into a from review_assets where id = l.asset_id;
  update review_links set approved_version = p_version, approved_name = left(nullif(trim(p_name), ''), 60), approved_at = now() where id = l.id;
  update review_assets set status = 'approved', updated_at = now() where id = a.id;
  insert into activity (actor, kind, detail, targets, project_id, meta)
  values (null, 'client_approved', a.title,
    array(select distinct x from unnest(array[a.owner_id, a.created_by] || array(select id from profiles where is_admin and active)) x where x is not null),
    a.project_id, jsonb_build_object('client_name', left(nullif(trim(p_name), ''), 60), 'asset', a.id, 'asset_title', a.title, 'version', p_version));
  return jsonb_build_object('ok', true);
end $$;

-- مفتاح الملف لنسخة مشاركة (الخادم بيطلبه قبل ما يعطي رابط تشغيل مؤقت)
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
grant execute on function public.review_public(text, text), public.review_public_comment(text, text, uuid, numeric, text, text),
  public.review_public_approve(text, text, uuid, text), public.review_public_media(text, text, uuid, text) to anon, authenticated;
revoke execute on function public.review_link_ok(text, text) from anon, authenticated, public;

commit;
