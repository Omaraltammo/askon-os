-- AskON OS — الإصدار "غرفة المونتاج"
-- بنود مرنة (وقت/مكان/وسوم اختيارية)، وسوم يعملها الفريق، مراحل مرنة لكل مشروع،
-- اقتراح مشاريع بموافقة المدير، تعليقات على الأفكار، وقوالب المراحل.
-- آمن لإعادة التشغيل، وما بيمسح أي بيانات.
begin;

-- 0) مساعدات
create or replace function public.askon_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select p.is_admin and p.active from public.profiles p where p.id = auth.uid()), false)
$$;
create or replace function public.askon_active() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select p.active from public.profiles p where p.id = auth.uid()), false)
$$;
grant execute on function public.askon_admin(), public.askon_active() to authenticated;

-- 1) البنود (tasks): كل شي اختياري
alter table public.tasks add column if not exists start_time time;
alter table public.tasks add column if not exists due_time   time;
alter table public.tasks add column if not exists all_day    boolean not null default false;
alter table public.tasks add column if not exists location   text;
alter table public.tasks add column if not exists tags       text[] not null default '{}'::text[];
alter table public.tasks add column if not exists stage      text;
alter table public.tasks add column if not exists created_by uuid default auth.uid();

-- 2) الوسوم: الفريق بيعملها بإيده
create table if not exists public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 1 and 40),
  color text not null default '#AD2074' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table public.tags enable row level security;
drop policy if exists "read" on public.tags;
drop policy if exists "write" on public.tags;
drop policy if exists "edit" on public.tags;
drop policy if exists "remove" on public.tags;
create policy "read"   on public.tags for select to authenticated using (askon_active());
create policy "write"  on public.tags for insert to authenticated with check (askon_active() and created_by = auth.uid());
create policy "edit"   on public.tags for update to authenticated using (askon_admin() or created_by = auth.uid());
create policy "remove" on public.tags for delete to authenticated using (askon_admin() or created_by = auth.uid());

-- 3) المشاريع: مراحل مرنة + اقتراح وموافقة
alter table public.projects add column if not exists stages      jsonb not null default '[]'::jsonb;
alter table public.projects add column if not exists proposed_by uuid;
alter table public.projects add column if not exists review_note text;
alter table public.projects add column if not exists idea_id     uuid;
alter table public.projects add column if not exists description text;
alter table public.projects add column if not exists approved_by uuid;
alter table public.projects add column if not exists approved_at timestamptz;
do $$ declare r record; begin
  for r in select conname from pg_constraint where conrelid = 'public.projects'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%status%' loop
    execute format('alter table public.projects drop constraint %I', r.conname);
  end loop; end $$;
alter table public.projects add constraint projects_status_chk check (status in ('proposed','active','done','archived','rejected'));

do $$ declare r record; begin
  for r in select policyname from pg_policies where schemaname = 'public' and tablename = 'projects' and cmd in ('SELECT','INSERT','UPDATE') loop
    execute format('drop policy %I on public.projects', r.policyname);
  end loop; end $$;
create policy "read" on public.projects for select to authenticated using (
  askon_admin() or (askon_can('projects_read') and (status not in ('proposed','rejected') or proposed_by = auth.uid())));
create policy "write" on public.projects for insert to authenticated with check (
  askon_admin() or (askon_active() and status = 'proposed' and proposed_by = auth.uid()));
create policy "edit" on public.projects for update to authenticated
  using (askon_admin() or (askon_can('projects_write') and status in ('active','done','archived')) or (proposed_by = auth.uid() and status = 'proposed'))
  with check (askon_admin() or (askon_can('projects_write') and status in ('active','done','archived')) or (proposed_by = auth.uid() and status = 'proposed'));

-- 4) الأفكار: صاحب الفكرة + التعليقات والنشاط عليها
alter table public.notes add column if not exists created_by uuid default auth.uid();
alter table public.comments alter column task_id drop not null;
alter table public.comments add column if not exists note_id uuid references public.notes(id) on delete cascade;
alter table public.activity add column if not exists note_id uuid references public.notes(id) on delete cascade;
alter table public.activity add column if not exists project_id uuid references public.projects(id) on delete cascade;
do $$ declare r record; begin
  for r in select tablename, policyname from pg_policies where schemaname = 'public' and tablename in ('comments','activity') and cmd = 'SELECT' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop; end $$;
create policy "read" on public.comments for select to authenticated using (
  (task_id is not null and exists (select 1 from public.tasks t where t.id = task_id)) or
  (note_id is not null and exists (select 1 from public.notes n where n.id = note_id)));
create policy "read" on public.activity for select to authenticated using (
  (task_id is null or exists (select 1 from public.tasks t where t.id = task_id)) and
  (note_id is null or exists (select 1 from public.notes n where n.id = note_id)));

-- 5) إعدادات عامة (قوالب المراحل) — قراءة للكل، تعديل للمدير
create table if not exists public.app_settings (key text primary key, value jsonb not null default '{}'::jsonb, updated_at timestamptz not null default now());
alter table public.app_settings enable row level security;
drop policy if exists "read" on public.app_settings;
drop policy if exists "admin" on public.app_settings;
create policy "read"  on public.app_settings for select to authenticated using (askon_active());
create policy "admin" on public.app_settings for all to authenticated using (askon_admin()) with check (askon_admin());
insert into public.app_settings (key, value) values ('stage_templates',
  '[{"name":"إنتاج فيديو","stages":["تحضير","تصوير","مونتاج","تسليم"]},{"name":"فعالية","stages":["تخطيط","تجهيز","يوم الفعالية","متابعة"]}]'::jsonb)
on conflict (key) do nothing;

-- 6) مفاتيح الصلاحيات الجديدة: الاستوديو، المشاريع، الأفكار، الأجندة (القديمة بتضل شغالة)
create or replace function public.askon_rank(v text) returns int language sql immutable as $$
  select case v when 'edit' then 2 when 'view' then 1 else 0 end $$;
update public.profiles p set access = p.access || jsonb_build_object(
  'studio',   coalesce(nullif(p.access->>'today',''), 'none'),
  'projects', (array['none','view','edit'])[1 + greatest(askon_rank(p.access->>'projects'), askon_rank(p.access->>'board'), askon_rank(p.access->>'table'))],
  'ideas',    coalesce(nullif(p.access->>'notes',''), 'none'),
  'agenda',   coalesce(nullif(p.access->>'calendar',''), 'none'))
where not (p.access ? 'studio');

create or replace function public.askon_can(kind text) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((
    select case
      when p.is_admin then true
      when not p.active then false
      when kind = 'tasks_read'     then exists (select 1 from jsonb_each_text(p.access) a where a.key in ('studio','projects','agenda','today','board','table','calendar') and a.value in ('view','edit'))
      when kind = 'tasks_write'    then exists (select 1 from jsonb_each_text(p.access) a where a.key in ('studio','projects','agenda','today','board','table','calendar') and a.value = 'edit')
      when kind = 'projects_read'  then exists (select 1 from jsonb_each_text(p.access) a where a.key in ('studio','projects','agenda','today','board','table','calendar') and a.value in ('view','edit'))
      when kind = 'projects_write' then coalesce(p.access->>'projects','none') = 'edit'
      when kind = 'notes_read'     then coalesce(p.access->>'ideas', p.access->>'notes', 'none') in ('view','edit')
      when kind = 'notes_write'    then coalesce(p.access->>'ideas', p.access->>'notes', 'none') = 'edit'
      else false end
    from public.profiles p where p.id = auth.uid()), false)
$$;

commit;
