-- يوم التصوير الكامل: إعدادات الكاميرا، لقطات مفصّلة، الفريق بالأدوار، الموقع، طلعة ورجعة المعدات، الملفات
alter table public.shoots add column if not exists status text not null default 'prep';
alter table public.shoots drop constraint if exists shoots_status_check;
alter table public.shoots add constraint shoots_status_check check (status in ('prep', 'ready', 'shooting', 'done', 'filed'));
alter table public.shoots add column if not exists cam jsonb not null default '{}'::jsonb;
alter table public.shoots add column if not exists crew_roles jsonb not null default '[]'::jsonb;
alter table public.shoots add column if not exists site jsonb not null default '{}'::jsonb;
alter table public.shoots add column if not exists gear_out jsonb not null default '{}'::jsonb;
alter table public.shoots add column if not exists files jsonb not null default '{}'::jsonb;
alter table public.shoots drop constraint if exists shoots_json_size;
alter table public.shoots add constraint shoots_json_size check (
  pg_column_size(shots) < 120000 and pg_column_size(cam) < 8000 and pg_column_size(crew_roles) < 20000
  and pg_column_size(site) < 12000 and pg_column_size(gear_out) < 30000 and pg_column_size(files) < 20000);

-- قوالب اللقطات اللي بيحفظها الفريق
create table if not exists public.shoot_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 80),
  shots jsonb not null default '[]'::jsonb check (pg_column_size(shots) < 120000),
  cam jsonb not null default '{}'::jsonb check (pg_column_size(cam) < 8000),
  created_by uuid references public.profiles(id) on delete set null default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.shoot_templates enable row level security;
drop policy if exists "read" on public.shoot_templates; create policy "read" on public.shoot_templates for select to authenticated using (askon_active());
drop policy if exists "ins" on public.shoot_templates;  create policy "ins"  on public.shoot_templates for insert to authenticated with check (askon_active());
drop policy if exists "del" on public.shoot_templates;  create policy "del"  on public.shoot_templates for delete to authenticated using (askon_admin() or created_by = auth.uid());

-- نوع نشاط جديد للإشعارات: shoot (انضفت ليوم تصوير / مشكلة بالمعدات / الملفات جاهزة للمونتاج)
do $$
declare kinds text;
begin
  select string_agg(quote_literal(k), ',') into kinds from (
    select distinct kind as k from public.activity
    union select unnest(array['created','status','comment','mention','assigned','file','note','deleted','updated',
      'proposed','approved','rejected','idea','review','review_ready','client_comment','client_approved','orig','shoot'])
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
    where a.created_at > cur and a.created_at <= mx and a.kind in ('mention', 'assigned', 'comment', 'client_comment', 'client_approved', 'approved', 'rejected', 'proposed', 'review_ready', 'shoot')
    order by a.created_at limit 100) q;
  insert into app_secrets (key, value) values ('push_cursor', mx::text) on conflict (key) do update set value = excluded.value, updated_at = now();
  return out;
end $$;

select 'shoot day ok' as status;
