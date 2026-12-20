-- العقود: عقد من عرض السعر، قالب محفوظ بإصدارات، رابط توقيع أونلاين للزبون
create table if not exists public.contract_templates (
  id uuid primary key default gen_random_uuid(),
  version text not null check (char_length(version) between 1 and 20),
  body jsonb not null check (pg_column_size(body) < 120000),
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.contract_templates enable row level security;
drop policy if exists "admin" on public.contract_templates;
create policy "admin" on public.contract_templates for all to authenticated using (askon_admin()) with check (askon_admin());

create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  seq bigserial,
  quote_id uuid references public.quotes(id) on delete set null,
  client_id uuid references public.clients(id) on delete set null,
  project_id uuid references public.projects(id) on delete set null,
  to_name text check (to_name is null or char_length(to_name) <= 160),
  status text not null default 'draft' check (status in ('draft', 'sent', 'signed', 'active', 'void')),
  doc jsonb not null default '{}'::jsonb check (pg_column_size(doc) < 160000),
  sign_token text unique check (sign_token is null or sign_token ~ '^[a-f0-9]{36}$'),
  client_sig jsonb check (client_sig is null or pg_column_size(client_sig) < 300000),
  askon_sig jsonb check (askon_sig is null or pg_column_size(askon_sig) < 300000),
  signed_at timestamptz, active_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists contracts_quote_idx on public.contracts(quote_id);
alter table public.contracts enable row level security;
drop policy if exists "admin" on public.contracts;
create policy "admin" on public.contracts for all to authenticated using (askon_admin()) with check (askon_admin());

-- صفحة التوقيع: الزبون بيشوف العقد من الرابط (بدون حساب)
create or replace function public.contract_view(p_token text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare c contracts;
begin
  if p_token is null or p_token !~ '^[a-f0-9]{36}$' then return jsonb_build_object('error', 'gone'); end if;
  select * into c from contracts where sign_token = p_token and status in ('sent', 'signed', 'active');
  if not found then return jsonb_build_object('error', 'gone'); end if;
  return jsonb_build_object('seq', c.seq, 'status', c.status, 'doc', c.doc, 'created_at', c.created_at,
    'askon_sig', c.askon_sig, 'client_sig', c.client_sig, 'signed_at', c.signed_at, 'hash', md5(c.doc::text));
end $$;

create or replace function public.contract_sign(p_token text, p_name text, p_title text, p_img text, p_ua text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare c contracts; sig jsonb; admins uuid[];
begin
  if p_token is null or p_token !~ '^[a-f0-9]{36}$' then return jsonb_build_object('error', 'gone'); end if;
  select * into c from contracts where sign_token = p_token for update;
  if not found or c.status <> 'sent' then return jsonb_build_object('error', 'gone'); end if;
  if p_name is null or char_length(trim(p_name)) < 2 or char_length(p_name) > 120 then return jsonb_build_object('error', 'name'); end if;
  if p_img is null or p_img !~ '^data:image/png;base64,[A-Za-z0-9+/=]+$' or char_length(p_img) > 250000 then return jsonb_build_object('error', 'sig'); end if;
  sig := jsonb_build_object('name', left(trim(p_name), 120), 'title', left(coalesce(trim(p_title), ''), 120), 'img', p_img,
    'ua', left(coalesce(p_ua, ''), 300), 'at', now(), 'hash', md5(c.doc::text));
  update contracts set client_sig = sig, status = 'signed', signed_at = now(), updated_at = now() where id = c.id;
  select coalesce(array_agg(id), '{}') into admins from profiles where is_admin and active;
  insert into activity (actor, kind, detail, targets, project_id, meta)
    values (null, 'contract', left(trim(p_name), 120) || ' وقّع العقد SC-' || to_char(c.created_at, 'YYYY') || '-' || lpad(c.seq::text, 3, '0'), admins, c.project_id,
      jsonb_build_object('contract', c.id, 'client_name', left(trim(p_name), 120)));
  return jsonb_build_object('ok', true, 'at', now(), 'hash', md5(c.doc::text));
end $$;
grant execute on function public.contract_view(text), public.contract_sign(text, text, text, text, text) to anon, authenticated;

-- نوع نشاط جديد: contract
do $$
declare kinds text;
begin
  select string_agg(quote_literal(k), ',') into kinds from (
    select distinct kind as k from public.activity
    union select unnest(array['created','status','comment','mention','assigned','file','note','deleted','updated',
      'proposed','approved','rejected','idea','review','review_ready','client_comment','client_approved','orig','shoot','contract'])
  ) s where k is not null;
  alter table public.activity drop constraint if exists activity_kind_check;
  execute 'alter table public.activity add constraint activity_kind_check check (kind in (' || kinds || '))';
end $$;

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
    where a.created_at > cur and a.created_at <= mx and a.kind in ('mention', 'assigned', 'comment', 'client_comment', 'client_approved', 'approved', 'rejected', 'proposed', 'review_ready', 'shoot', 'contract')
    order by a.created_at limit 100) q;
  insert into app_secrets (key, value) values ('push_cursor', mx::text) on conflict (key) do update set value = excluded.value, updated_at = now();
  return out;
end $$;

select 'contracts ok' as status;
